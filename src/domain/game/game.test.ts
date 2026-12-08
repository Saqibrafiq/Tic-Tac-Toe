import { describe, expect, it } from 'vitest';

import { EMPTY_BOARD } from './constants';
import { InvalidMoveError } from './errors';
import { createGame, jumpTo, play, redo, replay, undo } from './game';
import type { GameState } from './types';

/** Recursively freezes a state so any mutation inside the engine throws (ES modules are strict). */
function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

function expectInvalid(action: () => unknown, reason: InvalidMoveError['reason']) {
  expect(action).toThrow(InvalidMoveError);
  expect(action).toThrow(expect.objectContaining({ reason }));
}

describe('createGame', () => {
  it('starts empty with X to move by default', () => {
    expect(createGame()).toEqual({
      firstPlayer: 'X',
      moves: [],
      cursor: 0,
      board: EMPTY_BOARD,
      status: { kind: 'in-progress', turn: 'X' },
    });
  });

  it('lets O start', () => {
    expect(createGame('O').status).toEqual({ kind: 'in-progress', turn: 'O' });
  });
});

describe('play', () => {
  it('places the current player’s mark and passes the turn', () => {
    const state = play(createGame(), 4);

    expect(state.board[4]).toBe('X');
    expect(state.moves).toEqual([4]);
    expect(state.cursor).toBe(1);
    expect(state.status).toEqual({ kind: 'in-progress', turn: 'O' });
  });

  it('detects a win', () => {
    // X: 0 1 2, O: 3 4
    const state = replay([0, 3, 1, 4, 2]);

    expect(state.status).toEqual({ kind: 'won', winner: 'X', line: [0, 1, 2] });
  });

  it('detects a draw', () => {
    // X O X / X O O / O X X
    const state = replay([0, 1, 2, 4, 3, 5, 7, 6, 8]);

    expect(state.status).toEqual({ kind: 'draw' });
  });

  it('rejects a cell off the board', () => {
    expectInvalid(() => play(createGame(), 9), 'out-of-range');
    expectInvalid(() => play(createGame(), -1), 'out-of-range');
    expectInvalid(() => play(createGame(), 0.5), 'out-of-range');
  });

  it('rejects an occupied cell', () => {
    expectInvalid(() => play(play(createGame(), 4), 4), 'occupied');
  });

  it('rejects any move after a win', () => {
    expectInvalid(() => play(replay([0, 3, 1, 4, 2]), 8), 'game-over');
  });

  it('describes the error for logs', () => {
    expect(() => play(createGame(), 42)).toThrow('Cell index is not on the board (cell 42)');
  });

  it('never mutates its input', () => {
    const before = deepFreeze(replay([0, 4]));

    expect(() => play(before, 8)).not.toThrow();
    expect(before).toEqual(replay([0, 4]));
  });

  it('discards the redo stack when playing after an undo', () => {
    const state = play(undo(undo(replay([0, 4, 8]))), 2);

    expect(state.moves).toEqual([0, 2]);
    expect(state.cursor).toBe(2);
  });
});

describe('undo / redo / jumpTo', () => {
  const game = replay([0, 4, 8]);

  it('undo removes the last applied move from the board but keeps it for redo', () => {
    const state = undo(game);

    expect(state.board[8]).toBeNull();
    expect(state.moves).toEqual([0, 4, 8]);
    expect(state.cursor).toBe(2);
    expect(state.status).toEqual({ kind: 'in-progress', turn: 'X' });
  });

  it('redo re-applies it', () => {
    expect(redo(undo(game))).toEqual(game);
  });

  it('undo on a fresh game and redo at the end return the same object', () => {
    const fresh = createGame();

    expect(undo(fresh)).toBe(fresh);
    expect(redo(game)).toBe(game);
  });

  it('undo reopens a finished game', () => {
    const won = replay([0, 3, 1, 4, 2]);

    expect(undo(won).status).toEqual({ kind: 'in-progress', turn: 'X' });
  });

  it('jumpTo moves anywhere in the history and clamps out-of-range targets', () => {
    expect(jumpTo(game, 1).board).toEqual(replay([0]).board);
    expect(jumpTo(game, -5).cursor).toBe(0);
    expect(jumpTo(game, 99).cursor).toBe(3);
    expect(jumpTo(game, 1.7).cursor).toBe(1);
  });

  it('jumpTo ignores NaN', () => {
    expect(jumpTo(game, Number.NaN)).toBe(game);
  });

  it('never mutate their input', () => {
    const frozen = deepFreeze(replay([0, 4, 8]));

    expect(() => [undo(frozen), redo(undo(frozen)), jumpTo(frozen, 0)]).not.toThrow();
  });
});

describe('replay', () => {
  it('rebuilds the same state as playing move by move', () => {
    const stepByStep = [0, 4, 8].reduce<GameState>(play, createGame('O'));

    expect(replay([0, 4, 8], 'O')).toEqual(stepByStep);
  });

  it('validates every move', () => {
    expectInvalid(() => replay([0, 0]), 'occupied');
  });
});
