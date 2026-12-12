import { describe, expect, it } from 'vitest';

import { createGame, replay } from '@/domain/game';
import { memoryStorage } from '@/test/memoryStorage';

import {
  createGameStore,
  GAME_STORAGE_KEY,
  MAX_STORED_RESULTS,
  restorePersistedGame,
  resultOf,
  selectScore,
} from './gameStore';

function stored(state: unknown, version = 1) {
  return { [GAME_STORAGE_KEY]: JSON.stringify({ state, version }) };
}

/** X wins on the top row: X 0, O 3, X 1, O 4, X 2. */
const X_WINS = [0, 3, 1, 4, 2];
/** X O X / X O O / O X X */
const DRAW = [0, 1, 2, 4, 3, 5, 7, 6, 8];

function playAll(store: ReturnType<typeof createGameStore>, cells: readonly number[]) {
  for (const cell of cells) store.getState().play(cell);
}

describe('createGameStore', () => {
  it('starts with an empty game, X first, and no results', () => {
    const state = createGameStore(memoryStorage()).getState();
    expect(state.game).toEqual(createGame('X'));
    expect(state.results).toEqual([]);
    expect(state.lastEvent).toBeNull();
    expect(state.eventId).toBe(0);
  });

  it('plays moves and records a played event', () => {
    const store = createGameStore(memoryStorage());
    store.getState().play(4);
    const state = store.getState();
    expect(state.game.board[4]).toBe('X');
    expect(state.lastEvent).toEqual({ type: 'played', player: 'X', cell: 4 });
    expect(state.eventId).toBe(1);
  });

  it('turns an illegal move into a rejected event without changing the game', () => {
    const store = createGameStore(memoryStorage());
    store.getState().play(4);
    const before = store.getState().game;
    store.getState().play(4);
    expect(store.getState().game).toBe(before);
    expect(store.getState().lastEvent).toEqual({ type: 'rejected', cell: 4, reason: 'occupied' });

    playAll(store, [0, 1, 8, 7]); // X 4, O 0, X 1, O 8, X 7: X wins the middle column
    store.getState().play(2);
    expect(store.getState().lastEvent).toEqual({ type: 'rejected', cell: 2, reason: 'game-over' });
  });

  it('undoes, redoes and jumps through history', () => {
    const store = createGameStore(memoryStorage());
    playAll(store, [0, 1, 2]);

    store.getState().undo();
    expect(store.getState().game.cursor).toBe(2);
    expect(store.getState().lastEvent).toEqual({ type: 'undo' });

    store.getState().redo();
    expect(store.getState().game.cursor).toBe(3);
    expect(store.getState().lastEvent).toEqual({ type: 'redo' });

    store.getState().jumpTo(1);
    expect(store.getState().game.cursor).toBe(1);
    expect(store.getState().lastEvent).toEqual({ type: 'jump', cursor: 1 });
  });

  it('ignores actions that change nothing', () => {
    const store = createGameStore(memoryStorage());
    store.getState().undo();
    store.getState().redo();
    expect(store.getState().eventId).toBe(0);
    expect(store.getState().lastEvent).toBeNull();
  });

  it('archives a finished game on restart but not an unfinished one', () => {
    const store = createGameStore(memoryStorage());
    playAll(store, X_WINS);
    store.getState().restart();
    expect(store.getState().results).toEqual(['X']);
    expect(store.getState().game.moves).toEqual([]);
    expect(store.getState().lastEvent).toEqual({ type: 'restart', firstPlayer: 'X' });

    store.getState().play(0);
    store.getState().restart();
    expect(store.getState().results).toEqual(['X']);
  });

  it('applies a new first player immediately only when no move has been played', () => {
    const store = createGameStore(memoryStorage());
    store.getState().setFirstPlayer('O');
    expect(store.getState().game.firstPlayer).toBe('O');

    store.getState().play(0);
    store.getState().setFirstPlayer('X');
    expect(store.getState().game.firstPlayer).toBe('O');
    expect(store.getState().preferredFirstPlayer).toBe('X');

    store.getState().restart();
    expect(store.getState().game.firstPlayer).toBe('X');
  });

  it('caps stored results', () => {
    const results = Array.from({ length: MAX_STORED_RESULTS }, () => 'draw');
    const storage = memoryStorage(
      stored({ firstPlayer: 'X', preferredFirstPlayer: 'X', moves: X_WINS, cursor: 5, results }),
    );
    const store = createGameStore(storage);
    store.getState().restart();
    expect(store.getState().results).toHaveLength(MAX_STORED_RESULTS);
    expect(store.getState().results.at(-1)).toBe('X');
  });
});

describe('persistence', () => {
  it('writes only the minimal game data', () => {
    const storage = memoryStorage();
    const store = createGameStore(storage);
    playAll(store, [0, 4]);
    store.getState().undo();

    const raw = storage.getItem(GAME_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw ?? '')).toEqual({
      state: { firstPlayer: 'X', preferredFirstPlayer: 'X', moves: [0, 4], cursor: 1, results: [] },
      version: 1,
    });
  });

  it('restores a saved game by replaying its moves', () => {
    const storage = memoryStorage(
      stored({
        firstPlayer: 'O',
        preferredFirstPlayer: 'O',
        moves: [0, 4, 8],
        cursor: 2,
        results: ['X', 'draw'],
      }),
    );
    const state = createGameStore(storage).getState();
    expect(state.game.board[0]).toBe('O');
    expect(state.game.board[4]).toBe('X');
    expect(state.game.board[8]).toBeNull();
    expect(state.game.moves).toEqual([0, 4, 8]);
    expect(state.results).toEqual(['X', 'draw']);
  });

  it.each([
    ['not an object', 'nonsense'],
    [
      'an unknown player',
      { firstPlayer: 'Z', preferredFirstPlayer: 'X', moves: [], cursor: 0, results: [] },
    ],
    [
      'an off-board cell',
      { firstPlayer: 'X', preferredFirstPlayer: 'X', moves: [9], cursor: 1, results: [] },
    ],
    [
      'a cursor past the moves',
      { firstPlayer: 'X', preferredFirstPlayer: 'X', moves: [0], cursor: 2, results: [] },
    ],
    [
      'a repeated cell',
      { firstPlayer: 'X', preferredFirstPlayer: 'X', moves: [0, 0], cursor: 2, results: [] },
    ],
    [
      'moves after a win',
      {
        firstPlayer: 'X',
        preferredFirstPlayer: 'X',
        moves: [...X_WINS, 5],
        cursor: 6,
        results: [],
      },
    ],
  ])('falls back to a new game when storage holds %s', (_label, state) => {
    const store = createGameStore(memoryStorage(stored(state)));
    expect(store.getState().game).toEqual(createGame('X'));
    expect(store.getState().results).toEqual([]);
  });

  it('restores a finished game', () => {
    expect(
      restorePersistedGame({
        firstPlayer: 'X',
        preferredFirstPlayer: 'X',
        moves: DRAW,
        cursor: 9,
        results: [],
      }),
    ).toMatchObject({ game: { status: { kind: 'draw' } } });
  });
});

describe('resultOf and selectScore', () => {
  it('maps a status to a result', () => {
    expect(resultOf(replay(X_WINS, 'X').status)).toBe('X');
    expect(resultOf(replay(DRAW, 'X').status)).toBe('draw');
    expect(resultOf(createGame('X').status)).toBeNull();
  });

  it('counts archived results and the current finished game', () => {
    expect(selectScore({ game: replay(X_WINS, 'X'), results: ['O', 'draw', 'X'] })).toEqual({
      X: 2,
      O: 1,
      draw: 1,
    });
    expect(selectScore({ game: createGame('X'), results: [] })).toEqual({ X: 0, O: 0, draw: 0 });
  });
});
