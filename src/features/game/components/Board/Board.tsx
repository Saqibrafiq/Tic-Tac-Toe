import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useAnimate } from 'motion/react-mini';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CELL_INDICES, type CellIndex } from '@/domain/game';
import { cn } from '@/shared/lib/cn';
import { DURATION, EASE_OUT_EXPO, STAGGER } from '@/shared/lib/motion';

import { playerName, positionName } from '../../lib/announcement';
import { nextCell } from '../../lib/gridNavigation';
import { HUMAN_PLAYER, selectIsAiTurn } from '../../store/gameStore';
import { useGameStore } from '../../store/useGameStore';
import { Mark } from '../Mark/Mark';
import { WinningLine } from '../WinningLine/WinningLine';

const SIZE = 3;
const ROWS = [0, 1, 2] as const;
/** Horizontal offsets of the "no" shake, in px. */
const SHAKE_X_PX = [0, -6, 6, -4, 4, 0];
/** Cells start slightly smaller and grow in. */
const ENTER_SCALE = 0.92;
/** A draw settles the board with one gentle pulse. */
const DRAW_PULSE_SCALE = ['scale(1)', 'scale(0.97)', 'scale(1)'];

/**
 * The 3×3 board as an ARIA grid. One cell is in the tab order at a time (roving tabindex);
 * arrows, Home and End move between cells and Enter or Space plays.
 */
export function Board({ className }: { className?: string }) {
  const { t } = useTranslation();
  const board = useGameStore((state) => state.game.board);
  const status = useGameStore((state) => state.game.status);
  const lastEvent = useGameStore((state) => state.lastEvent);
  const eventId = useGameStore((state) => state.eventId);
  const play = useGameStore((state) => state.play);
  const mode = useGameStore((state) => state.mode);

  const [active, setActive] = useState<CellIndex>(0);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();

  // A gentle shake says "no" when a move is refused.
  useEffect(() => {
    if (lastEvent?.type !== 'rejected' || reduceMotion) return;
    void animate(
      scope.current,
      { transform: SHAKE_X_PX.map((x) => `translateX(${String(x)}px)`) },
      { duration: DURATION.slow, ease: 'easeOut' },
    );
  }, [eventId, lastEvent, reduceMotion, animate, scope]);

  // When the move that ends a game in a draw is played, the board settles with a gentle pulse.
  useEffect(() => {
    if (lastEvent?.type !== 'played' || status.kind !== 'draw' || reduceMotion) return;
    void animate(
      scope.current,
      { transform: DRAW_PULSE_SCALE },
      { duration: DURATION.slow * 2, ease: 'easeInOut' },
    );
  }, [eventId, lastEvent, status.kind, reduceMotion, animate, scope]);

  const winningLine = status.kind === 'won' ? status.line : null;
  // Endings without a winner to celebrate fade the board: every mark after a draw, and all but
  // the computer's winning line after a loss.
  const lostToComputer = mode === 'ai' && status.kind === 'won' && status.winner !== HUMAN_PLAYER;
  const aiTurn = useGameStore(selectIsAiTurn);
  // No one can play when the game is over or while the computer is choosing.
  const turn = status.kind === 'in-progress' && !aiTurn ? status.turn : null;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = nextCell(active, event.key, event.ctrlKey || event.metaKey);
    if (target === null) return;
    event.preventDefault();
    setActive(target);
    cellRefs.current[target]?.focus();
  }

  function labelFor(cell: CellIndex) {
    const position = positionName(t, cell);
    const mark = board[cell];
    if (!mark) return t('game.cellLabel.empty', { position });
    const player = playerName(t, mark);
    return winningLine?.includes(cell)
      ? t('game.cellLabel.winning', { position, player })
      : t('game.cellLabel.taken', { position, player });
  }

  return (
    <div
      ref={scope}
      role="grid"
      // Focus lives on the cells (roving tabindex); -1 only makes the grid itself focusable by script.
      tabIndex={-1}
      aria-label={t('game.board')}
      onKeyDown={onKeyDown}
      className={cn('relative grid aspect-square w-full grid-rows-3 gap-2 sm:gap-3', className)}
    >
      {ROWS.map((row) => (
        <div key={row} role="row" className="grid grid-cols-3 gap-2 sm:gap-3">
          {CELL_INDICES.slice(row * SIZE, row * SIZE + SIZE).map((cell) => {
            const mark = board[cell];
            const winning = winningLine?.includes(cell) ?? false;
            const faded = status.kind === 'draw' || (lostToComputer && !winning);
            const unavailable = mark !== null || turn === null;
            return (
              <m.div
                key={cell}
                role="gridcell"
                className="min-h-0"
                initial={{ opacity: 0, scale: ENTER_SCALE }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: DURATION.slow, delay: cell * STAGGER, ease: EASE_OUT_EXPO }}
              >
                <button
                  ref={(element) => {
                    cellRefs.current[cell] = element;
                  }}
                  type="button"
                  tabIndex={cell === active ? 0 : -1}
                  aria-label={labelFor(cell)}
                  aria-disabled={unavailable}
                  data-winning={winning || undefined}
                  data-faded={faded || undefined}
                  onFocus={() => {
                    setActive(cell);
                  }}
                  onClick={() => {
                    play(cell);
                  }}
                  className={cn(
                    'group relative grid size-full place-items-center rounded-2xl border border-border bg-surface p-[12%] shadow-soft',
                    'transition-[background-color,border-color,transform] duration-(--duration-fast) ease-out-expo',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    !unavailable && 'cursor-pointer hover:border-border-strong active:scale-[0.97]',
                    winning && 'motion-safe:animate-pulse',
                    winning && (mark === 'X' ? 'bg-player-x/10' : 'bg-player-o/10'),
                  )}
                >
                  {mark ? (
                    <Mark
                      player={mark}
                      className={cn(
                        'transition-[opacity,filter] duration-(--duration-slow)',
                        faded && 'opacity-35 grayscale',
                      )}
                    />
                  ) : (
                    turn && (
                      <Mark
                        player={turn}
                        animate={false}
                        className="opacity-0 transition-opacity duration-(--duration-fast) group-hover:opacity-25 group-focus-visible:opacity-25"
                      />
                    )
                  )}
                </button>
              </m.div>
            );
          })}
        </div>
      ))}
      {status.kind === 'won' && <WinningLine line={status.line} winner={status.winner} />}
    </div>
  );
}
