import { useTranslation } from 'react-i18next';

import { type Board, CELL_INDICES, type CellIndex, type Line } from '@/domain/game';
import { cn } from '@/shared/lib/cn';

import { positionText } from '../NodeDetails/nodeText';

/**
 * A plain 3×3 board for setting up positions. Empty squares are buttons; taken squares and
 * squares after the game has ended are disabled.
 */
export function AnalysisBoard({
  board,
  winningLine,
  disabled,
  onPlay,
}: {
  board: Board;
  winningLine: Line | null;
  disabled: boolean;
  onPlay: (cell: CellIndex) => void;
}) {
  const { t } = useTranslation();

  const label = (cell: CellIndex) => {
    const position = positionText(t, cell);
    const mark = board[cell];
    if (!mark) return t('game.cellLabel.empty', { position });
    const player = t(`player.${mark}`);
    return winningLine?.includes(cell)
      ? t('game.cellLabel.winning', { position, player })
      : t('game.cellLabel.taken', { position, player });
  };

  return (
    <div
      role="group"
      aria-label={t('analysis.board')}
      className="grid aspect-square w-full grid-cols-3 gap-2 rounded-2xl bg-border p-2"
    >
      {CELL_INDICES.map((cell) => {
        const mark = board[cell];
        return (
          <button
            key={cell}
            type="button"
            aria-label={label(cell)}
            disabled={disabled || mark !== null}
            onClick={() => {
              onPlay(cell);
            }}
            className={cn(
              'grid place-items-center rounded-xl bg-surface font-mono text-4xl font-semibold transition-colors duration-(--duration-fast)',
              'enabled:hover:bg-surface-muted disabled:cursor-default',
              mark === 'X' && 'text-player-x',
              mark === 'O' && 'text-player-o',
              winningLine?.includes(cell) && 'bg-surface-muted',
            )}
          >
            <span aria-hidden="true">{mark}</span>
          </button>
        );
      })}
    </div>
  );
}
