import * as m from 'motion/react-m';

import type { Player } from '@/domain/game';
import { cn } from '@/shared/lib/cn';
import { DURATION, EASE_OUT_EXPO } from '@/shared/lib/motion';

/** Drawing coordinates: a 100×100 box with the mark inset so strokes never clip. */
const VIEW_BOX = '0 0 100 100';
const INSET = 22;
const FAR = 100 - INSET;
const CENTER = 50;
const RADIUS = 28;
const STROKE_WIDTH = 10;

export interface MarkProps {
  player: Player;
  /** Draw the strokes in, as when the move is played. Off for previews and small icons. */
  animate?: boolean;
  className?: string;
}

/** An X or O drawn as SVG strokes in the player's colour. Decorative: cells carry the label. */
export function Mark({ player, animate = true, className }: MarkProps) {
  const draw = animate
    ? {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity: 1 },
      }
    : {};
  const transition = { duration: DURATION.draw, ease: EASE_OUT_EXPO };

  return (
    <svg
      viewBox={VIEW_BOX}
      aria-hidden="true"
      focusable="false"
      data-player={player}
      className={cn('size-full', player === 'X' ? 'text-player-x' : 'text-player-o', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
    >
      {player === 'X' ? (
        <>
          <m.line x1={INSET} y1={INSET} x2={FAR} y2={FAR} {...draw} transition={transition} />
          <m.line
            x1={FAR}
            y1={INSET}
            x2={INSET}
            y2={FAR}
            {...draw}
            transition={{ ...transition, delay: animate ? DURATION.draw / 2 : 0 }}
          />
        </>
      ) : (
        <m.circle cx={CENTER} cy={CENTER} r={RADIUS} {...draw} transition={transition} />
      )}
    </svg>
  );
}
