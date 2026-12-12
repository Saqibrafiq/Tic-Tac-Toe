import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';

import { cn } from '@/shared/lib/cn';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card/Card';

import { playerName } from '../../lib/announcement';
import { selectScore } from '../../store/gameStore';
import { useGameStore } from '../../store/useGameStore';

/** Wins per player and draws across this browser's games. */
export function Scoreboard({ className }: { className?: string }) {
  const { t } = useTranslation();
  const score = useGameStore(useShallow(selectScore));

  const entries = [
    {
      id: 'X',
      label: t('game.score.wins', { player: playerName(t, 'X') }),
      value: score.X,
      tone: 'text-player-x',
    },
    { id: 'draw', label: t('game.score.draws'), value: score.draw, tone: 'text-text' },
    {
      id: 'O',
      label: t('game.score.wins', { player: playerName(t, 'O') }),
      value: score.O,
      tone: 'text-player-o',
    },
  ] as const;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{t('game.score.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col-reverse gap-1 rounded-xl bg-surface-muted p-3"
            >
              <dt className="text-xs text-muted">{entry.label}</dt>
              <dd className={cn('text-2xl font-semibold tabular-nums', entry.tone)}>
                {entry.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
