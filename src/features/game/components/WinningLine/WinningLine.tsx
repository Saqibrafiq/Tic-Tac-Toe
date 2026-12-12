import * as m from 'motion/react-m';

import type { CellIndex, Line, Player } from '@/domain/game';
import { cn } from '@/shared/lib/cn';
import { DURATION, EASE_OUT_EXPO } from '@/shared/lib/motion';

const SIZE = 3;
const HALF = 0.5;
/** How far past the outer cells' centres the stroke reaches, in cells. */
const OVERSHOOT = 0.3;
const STROKE_WIDTH = 0.08;

function centerOf(cell: CellIndex) {
  return { x: (cell % SIZE) + HALF, y: Math.floor(cell / SIZE) + HALF };
}

/** A stroke through the three winning cells, drawn over the board. Decorative. */
export function WinningLine({ line, winner }: { line: Line; winner: Player }) {
  const start = centerOf(line[0]);
  const end = centerOf(line[2]);
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const dx = ((end.x - start.x) / length) * OVERSHOOT;
  const dy = ((end.y - start.y) / length) * OVERSHOOT;

  return (
    <svg
      viewBox={`0 0 ${String(SIZE)} ${String(SIZE)}`}
      aria-hidden="true"
      focusable="false"
      data-testid="winning-line"
      className={cn(
        'pointer-events-none absolute inset-0 size-full',
        winner === 'X' ? 'text-player-x' : 'text-player-o',
      )}
    >
      <m.line
        x1={start.x - dx}
        y1={start.y - dy}
        x2={end.x + dx}
        y2={end.y + dy}
        stroke="currentColor"
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: DURATION.slow, delay: DURATION.draw, ease: EASE_OUT_EXPO }}
      />
    </svg>
  );
}
