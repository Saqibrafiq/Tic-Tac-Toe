import * as m from 'motion/react-m';
import { useTranslation } from 'react-i18next';

import { PLAYERS } from '@/domain/game';
import { cn } from '@/shared/lib/cn';
import { SPRING } from '@/shared/lib/motion';
import { Spinner } from '@/shared/ui/Spinner/Spinner';

import { statusText } from '../../lib/announcement';
import { selectIsAiTurn } from '../../store/gameStore';
import { useGameStore } from '../../store/useGameStore';
import { Mark } from '../Mark/Mark';

/**
 * Whose turn it is, or how the game ended. Visual only: the Announcer speaks changes, so this
 * is not a live region (that would announce everything twice).
 */
export function StatusBar({ className }: { className?: string }) {
  const { t } = useTranslation();
  const status = useGameStore((state) => state.game.status);
  const mode = useGameStore((state) => state.mode);
  const names = useGameStore((state) => state.playerNames);
  const thinking = useGameStore(selectIsAiTurn);

  const highlighted =
    status.kind === 'in-progress' ? status.turn : status.kind === 'won' ? status.winner : null;

  const text = statusText(t, status, mode, names);

  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      <div className="relative inline-grid grid-cols-2 gap-1 rounded-xl bg-surface-muted p-1">
        {PLAYERS.map((player) => (
          <div key={player} className="relative grid size-10 place-items-center">
            {highlighted === player && (
              <m.span
                layoutId="turn-indicator"
                data-testid="turn-indicator"
                transition={SPRING.snappy}
                className="absolute inset-0 rounded-lg bg-surface shadow-soft"
              />
            )}
            <Mark player={player} animate={false} className="relative size-6" />
          </div>
        ))}
      </div>
      <p
        className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        data-testid="status-text"
        aria-busy={thinking || undefined}
      >
        {thinking && <Spinner decorative size="sm" />}
        {text}
      </p>
    </div>
  );
}
