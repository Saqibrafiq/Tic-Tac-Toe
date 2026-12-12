import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { DIFFICULTIES } from '@/domain/ai';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card/Card';

import {
  type AiGame,
  type LocalResult,
  type Streak,
  streaks,
  tally,
  tallyByDifficulty,
  tallyLocal,
  winRate,
} from '../../lib/stats';
import { DifficultyTable } from '../DifficultyTable/DifficultyTable';
import { ResetStatsDialog } from '../ResetStatsDialog/ResetStatsDialog';
import { StatTiles } from '../StatTiles/StatTiles';

export interface StatsPageProps {
  /** Games against the computer, oldest first. */
  aiGames: readonly AiGame[];
  /** Two-player results, oldest first. */
  localResults: readonly LocalResult[];
  onReset: () => void;
  /** Shown when there are no games yet, e.g. a link to the game (supplied by the app). */
  emptyAction?: ReactNode;
}

/** Results of finished games: totals, streaks and a breakdown by difficulty. */
export function StatsPage({ aiGames, localResults, onReset, emptyAction }: StatsPageProps) {
  const { t, i18n } = useTranslation();
  const number = new Intl.NumberFormat(i18n.language);
  const percent = new Intl.NumberFormat(i18n.language, { style: 'percent' });

  const outcomes = aiGames.map((game) => game.outcome);
  const total = tally(outcomes);
  const rate = winRate(total);
  const { current, bestWin } = streaks(outcomes);
  const local = tallyLocal(localResults);
  const hasGames = aiGames.length + localResults.length > 0;

  const streakText = (streak: Streak | null) =>
    streak ? t(`stats.streak.${streak.outcome}`, { count: streak.length }) : t('stats.noStreak');

  return (
    <div className="flex flex-col gap-6">
      <title>{t('app.pageTitle', { page: t('stats.title') })}</title>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t('stats.title')}</h1>
          <p className="text-sm text-muted">{t('stats.description')}</p>
        </div>
        {hasGames && <ResetStatsDialog onReset={onReset} />}
      </header>

      {hasGames ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle level={2}>{t('stats.vsComputer')}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <StatTiles
                label={t('stats.vsComputer')}
                entries={[
                  { id: 'games', label: t('stats.games'), value: number.format(total.games) },
                  {
                    id: 'rate',
                    label: t('stats.winRate'),
                    value: rate === null ? t('stats.noRate') : percent.format(rate),
                  },
                  { id: 'current', label: t('stats.currentStreak'), value: streakText(current) },
                  {
                    id: 'best',
                    label: t('stats.bestStreak'),
                    value:
                      bestWin > 0
                        ? streakText({ outcome: 'win', length: bestWin })
                        : t('stats.noStreak'),
                  },
                ]}
              />
              <DifficultyTable rows={tallyByDifficulty(aiGames, DIFFICULTIES)} total={total} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle level={2}>{t('stats.twoPlayers')}</CardTitle>
            </CardHeader>
            <CardContent>
              <StatTiles
                label={t('stats.twoPlayers')}
                entries={[
                  { id: 'x', label: t('stats.xWins'), value: number.format(local.X) },
                  { id: 'o', label: t('stats.oWins'), value: number.format(local.O) },
                  { id: 'draws', label: t('stats.draws'), value: number.format(local.draw) },
                ]}
              />
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="items-start">
          <p className="text-muted">{t('stats.empty')}</p>
          {emptyAction}
        </Card>
      )}
    </div>
  );
}
