import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { CELL_INDICES, PLAYERS } from './constants';
import { InvalidMoveError } from './errors';
import { createGame, jumpTo, play, redo, replay, undo } from './game';
import { emptyCells, opponentOf, playerForMove } from './rules';
import type { CellIndex, GameState, Player } from './types';

const playerArb = fc.constantFrom(...PLAYERS);

/** Plays distinct cells in order, stopping as soon as the game ends, so every game is legal. */
function playUntilOver(order: readonly CellIndex[], firstPlayer: Player): GameState {
  let state = createGame(firstPlayer);
  for (const cell of order) {
    if (state.status.kind !== 'in-progress') break;
    state = play(state, cell);
  }
  return state;
}

/** Any legal game, from empty to finished. */
const gameArb = fc
  .tuple(fc.shuffledSubarray([...CELL_INDICES]), playerArb)
  .map(([order, firstPlayer]) => playUntilOver(order, firstPlayer));

/** A game that has ended (win or draw). */
const finishedGameArb = fc
  .tuple(fc.shuffledSubarray([...CELL_INDICES], { minLength: 9 }), playerArb)
  .map(([order, firstPlayer]) => playUntilOver(order, firstPlayer));

function countMarks(state: GameState, player: Player) {
  return state.board.filter((cell) => cell === player).length;
}

describe('engine invariants (property-based)', () => {
  it('mark counts never differ by more than one, and the first player is never behind', () => {
    fc.assert(
      fc.property(gameArb, (state) => {
        const first = countMarks(state, state.firstPlayer);
        const second = countMarks(state, opponentOf(state.firstPlayer));
        expect(first - second).toBeGreaterThanOrEqual(0);
        expect(first - second).toBeLessThanOrEqual(1);
      }),
    );
  });

  it('a finished game accepts no further moves', () => {
    fc.assert(
      fc.property(finishedGameArb, fc.constantFrom(...CELL_INDICES), (state, cell) => {
        expect(state.status.kind).not.toBe('in-progress');
        expect(() => play(state, cell)).toThrow(InvalidMoveError);
      }),
    );
  });

  it('only the player who moved last can have won', () => {
    fc.assert(
      fc.property(gameArb, (state) => {
        if (state.status.kind === 'won') {
          expect(state.status.winner).toBe(playerForMove(state.cursor - 1, state.firstPlayer));
          for (const cell of state.status.line) {
            expect(state.board[cell]).toBe(state.status.winner);
          }
        }
      }),
    );
  });

  it('a draw is a full board without a winner', () => {
    fc.assert(
      fc.property(finishedGameArb, (state) => {
        if (state.status.kind === 'draw') {
          expect(emptyCells(state.board)).toHaveLength(0);
        }
      }),
    );
  });

  it('replay(moves) is deterministic and matches the original game', () => {
    fc.assert(
      fc.property(gameArb, (state) => {
        const replayed = replay(state.moves, state.firstPlayer);
        expect(replayed).toEqual(state);
        expect(replay(state.moves, state.firstPlayer)).toEqual(replayed);
      }),
    );
  });

  it('undo then redo returns the same state', () => {
    fc.assert(
      fc.property(gameArb, (state) => {
        expect(redo(undo(state))).toEqual(state);
      }),
    );
  });

  it('undoing k moves and redoing k moves returns the same state', () => {
    fc.assert(
      fc.property(gameArb, fc.nat(9), (state, k) => {
        let travelled = state;
        for (let i = 0; i < k; i++) travelled = undo(travelled);
        for (let i = 0; i < k; i++) travelled = redo(travelled);
        expect(travelled).toEqual(state);
      }),
    );
  });

  it('jumping to any point equals replaying that prefix', () => {
    fc.assert(
      fc.property(gameArb, fc.nat(9), (state, target) => {
        const cursor = Math.min(target, state.moves.length);
        const jumped = jumpTo(state, cursor);
        const prefix = replay(state.moves.slice(0, cursor), state.firstPlayer);
        expect(jumped.board).toEqual(prefix.board);
        expect(jumped.status).toEqual(prefix.status);
      }),
    );
  });

  it('rejects every integer that is not a cell index', () => {
    fc.assert(
      fc.property(
        fc.integer().filter((n) => n < 0 || n > 8),
        (cell) => {
          expect(() => play(createGame(), cell)).toThrow(
            expect.objectContaining({ reason: 'out-of-range' }),
          );
        },
      ),
    );
  });
});
