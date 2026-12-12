import type { Board, CellIndex } from '@/domain/game';
import { cn } from '@/shared/lib/cn';

/** A small, decorative picture of a position; the latest move is outlined. */
export function MiniBoard({
  board,
  highlight,
  className,
}: {
  board: Board;
  highlight?: CellIndex | null;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'grid size-16 shrink-0 grid-cols-3 gap-0.5 rounded-md bg-border p-0.5',
        className,
      )}
    >
      {board.map((cell, index) => (
        <span
          // The board is a fixed 3×3 grid, so the index is a stable key.
          key={index}
          className={cn(
            'grid place-items-center rounded-[3px] bg-surface font-mono text-[0.625rem] font-semibold',
            cell === 'X' && 'text-player-x',
            cell === 'O' && 'text-player-o',
            highlight === index && 'ring-1 ring-ring ring-inset',
          )}
        >
          {cell}
        </span>
      ))}
    </div>
  );
}
