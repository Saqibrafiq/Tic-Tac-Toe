import { useTranslation } from 'react-i18next';

import { selectMoveHistory } from '@/domain/game';
import { cn } from '@/shared/lib/cn';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card/Card';
import { VisuallyHidden } from '@/shared/ui/VisuallyHidden/VisuallyHidden';

import { playerName, positionName } from '../../lib/announcement';
import { useGameStore } from '../../store/useGameStore';
import { Mark } from '../Mark/Mark';

const itemClasses =
  'flex h-9 w-full items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=step]:bg-surface-muted aria-[current=step]:font-semibold';

/**
 * Every move, including undone ones; choosing a move jumps the board to just after it.
 * The current position is marked with aria-current="step".
 */
export function MoveHistory({ className }: { className?: string }) {
  const { t } = useTranslation();
  const game = useGameStore((state) => state.game);
  const jumpTo = useGameStore((state) => state.jumpTo);
  // Names are for two-player games; against the computer the marks are clearer.
  const names = useGameStore((state) => (state.mode === 'local' ? state.playerNames : undefined));
  const history = selectMoveHistory(game);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{t('game.history.title')}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="flex max-h-72 flex-col gap-0.5 overflow-y-auto">
          <li>
            <button
              type="button"
              aria-current={game.cursor === 0 ? 'step' : undefined}
              onClick={() => {
                jumpTo(0);
              }}
              className={itemClasses}
            >
              <span className="w-5 text-right text-xs text-muted tabular-nums">0</span>
              {t('game.history.start')}
            </button>
          </li>
          {history.map((move) => (
            <li key={move.number}>
              <button
                type="button"
                aria-current={game.cursor === move.number ? 'step' : undefined}
                onClick={() => {
                  jumpTo(move.number);
                }}
                className={cn(itemClasses, !move.applied && 'text-muted line-through')}
              >
                <span className="w-5 text-right text-xs text-muted tabular-nums">
                  {move.number}
                </span>
                <Mark player={move.player} animate={false} className="size-4 shrink-0" />
                <span className="min-w-0 truncate">
                  {t('game.history.move', {
                    player: playerName(t, move.player, names),
                    position: positionName(t, move.cell),
                  })}
                </span>
                {!move.applied && <VisuallyHidden> {t('game.history.undone')}</VisuallyHidden>}
              </button>
            </li>
          ))}
        </ol>
        {history.length === 0 && (
          <p className="mt-2 px-2 text-sm text-muted">{t('game.history.empty')}</p>
        )}
      </CardContent>
    </Card>
  );
}
