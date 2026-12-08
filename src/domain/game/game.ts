import { DEFAULT_FIRST_PLAYER } from './constants';
import { InvalidMoveError } from './errors';
import { boardAfter, evaluate, isCellIndex, placeMark, playerForMove } from './rules';
import type { CellIndex, GameState, Player } from './types';

function deriveState(firstPlayer: Player, moves: readonly CellIndex[], cursor: number): GameState {
  const board = boardAfter(moves, cursor, firstPlayer);
  return {
    firstPlayer,
    moves,
    cursor,
    board,
    status: evaluate(board, playerForMove(cursor, firstPlayer)),
  };
}

export function createGame(firstPlayer: Player = DEFAULT_FIRST_PLAYER): GameState {
  return deriveState(firstPlayer, [], 0);
}

/**
 * Plays `cell` for the player whose turn it is. Playing after an undo discards the redo stack.
 * @throws {InvalidMoveError} if the cell is off the board, taken, or the game is over.
 */
export function play(state: GameState, cell: number): GameState {
  if (!isCellIndex(cell)) {
    throw new InvalidMoveError('out-of-range', cell);
  }
  if (state.status.kind !== 'in-progress') {
    throw new InvalidMoveError('game-over', cell);
  }
  if (state.board[cell] !== null) {
    throw new InvalidMoveError('occupied', cell);
  }

  const moves = [...state.moves.slice(0, state.cursor), cell];
  const board = placeMark(state.board, cell, state.status.turn);
  return {
    firstPlayer: state.firstPlayer,
    moves,
    cursor: moves.length,
    board,
    status: evaluate(board, playerForMove(moves.length, state.firstPlayer)),
  };
}

/** Moves the cursor to `cursor` (time travel). Out-of-range values are clamped; NaN is ignored. */
export function jumpTo(state: GameState, cursor: number): GameState {
  if (Number.isNaN(cursor)) {
    return state;
  }
  const target = Math.min(Math.max(Math.trunc(cursor), 0), state.moves.length);
  return target === state.cursor ? state : deriveState(state.firstPlayer, state.moves, target);
}

/** Steps back one move. Returns the same state when there is nothing to undo. */
export function undo(state: GameState): GameState {
  return jumpTo(state, state.cursor - 1);
}

/** Re-applies the next undone move. Returns the same state when there is nothing to redo. */
export function redo(state: GameState): GameState {
  return jumpTo(state, state.cursor + 1);
}

/**
 * Rebuilds a game from a move list, validating every move.
 * @throws {InvalidMoveError} at the first illegal move.
 */
export function replay(
  moves: readonly number[],
  firstPlayer: Player = DEFAULT_FIRST_PLAYER,
): GameState {
  return moves.reduce(play, createGame(firstPlayer));
}
