import { InvalidMoveError, isCellIndex, type Player, PLAYERS, replay } from '@/domain/game';

import type { InsightPosition } from '../hooks/useSearchTree';

/**
 * A position in a URL: the moves as one digit per cell ("402" = centre, top left, top right),
 * plus who moved first. Short, readable and shareable.
 */
export function encodeMoves(moves: readonly number[]) {
  return moves.join('');
}

export const EMPTY_POSITION: InsightPosition = { moves: [], firstPlayer: 'X' };

/** Parses URL values into a legal position; anything invalid gives the empty board. */
export function decodePosition(moves: unknown, first: unknown): InsightPosition {
  const firstPlayer: Player = PLAYERS.find((player) => player === first) ?? 'X';
  if (typeof moves !== 'string' && typeof moves !== 'number')
    return { ...EMPTY_POSITION, firstPlayer };
  const cells = Array.from(String(moves), Number);
  if (!cells.every(isCellIndex)) return { ...EMPTY_POSITION, firstPlayer };
  try {
    // Replaying through the engine rejects repeated cells and moves after the game ended.
    replay(cells, firstPlayer);
    return { moves: cells, firstPlayer };
  } catch (error) {
    if (error instanceof InvalidMoveError) return { ...EMPTY_POSITION, firstPlayer };
    throw error;
  }
}
