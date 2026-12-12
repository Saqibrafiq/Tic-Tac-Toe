import { useTranslation } from 'react-i18next';

import type { Difficulty } from '@/domain/ai';

import { type Tally, winRate } from '../../lib/stats';

const DIFFICULTY_KEYS = {
  easy: 'game.difficulty.easy',
  medium: 'game.difficulty.medium',
  unbeatable: 'game.difficulty.unbeatable',
} as const;

export interface DifficultyRow {
  readonly difficulty: Difficulty | null;
  readonly tally: Tally;
}

/** Wins, losses and draws against the computer, one row per difficulty plus a total. */
export function DifficultyTable({ rows, total }: { rows: readonly DifficultyRow[]; total: Tally }) {
  const { t, i18n } = useTranslation();
  const number = new Intl.NumberFormat(i18n.language);
  const percent = new Intl.NumberFormat(i18n.language, { style: 'percent' });

  const cells = (tally: Tally) => {
    const rate = winRate(tally);
    return (
      <>
        <td className="px-3 py-2 text-right tabular-nums">{number.format(tally.games)}</td>
        <td className="px-3 py-2 text-right tabular-nums">{number.format(tally.wins)}</td>
        <td className="px-3 py-2 text-right tabular-nums">{number.format(tally.losses)}</td>
        <td className="px-3 py-2 text-right tabular-nums">{number.format(tally.draws)}</td>
        <td className="px-3 py-2 text-right tabular-nums">
          {rate === null ? t('stats.noRate') : percent.format(rate)}
        </td>
      </>
    );
  };

  return (
    // Scrolls sideways on narrow screens instead of squeezing the columns.
    <div
      className="overflow-x-auto"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be reachable by keyboard
      tabIndex={0}
      role="region"
      aria-label={t('stats.byDifficulty')}
    >
      <table className="w-full text-sm">
        <caption className="sr-only">{t('stats.byDifficulty')}</caption>
        <thead className="text-xs text-muted">
          <tr className="border-b border-border">
            <th scope="col" className="px-3 py-2 text-left font-medium">
              {t('stats.difficulty')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('stats.games')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('stats.wins')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('stats.losses')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('stats.draws')}
            </th>
            <th scope="col" className="px-3 py-2 text-right font-medium">
              {t('stats.winRate')}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ difficulty, tally }) => (
            <tr key={difficulty ?? 'earlier'} className="border-b border-border">
              <th scope="row" className="px-3 py-2 text-left font-medium">
                {difficulty ? t(DIFFICULTY_KEYS[difficulty]) : t('stats.earlier')}
              </th>
              {cells(tally)}
            </tr>
          ))}
        </tbody>
        <tfoot className="font-semibold">
          <tr>
            <th scope="row" className="px-3 py-2 text-left">
              {t('stats.all')}
            </th>
            {cells(total)}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
