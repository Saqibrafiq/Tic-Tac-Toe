import { describe, expect, it } from 'vitest';

import { type CellIndex, createGame, jumpTo, replay } from '@/domain/game';
import { memoryStorage } from '@/test/memoryStorage';

import {
  createGameStore,
  GAME_STORAGE_KEY,
  MAX_STORED_RESULTS,
  migratePersistedGame,
  PLAYER_NAME_MAX_LENGTH,
  redoTarget,
  restorePersistedGame,
  resultOf,
  selectCanRedo,
  selectCanUndo,
  selectIsAiTurn,
  selectRecords,
  selectScore,
  undoTarget,
} from './gameStore';

function stored(state: unknown, version = 4) {
  return { [GAME_STORAGE_KEY]: JSON.stringify({ state, version }) };
}

/** A valid version 4 saved state, with overrides. */
function saved(overrides: Record<string, unknown> = {}) {
  return {
    firstPlayer: 'X',
    preferredFirstPlayer: 'X',
    mode: 'local',
    difficulty: 'medium',
    moves: [],
    cursor: 0,
    records: [],
    playerNames: { X: '', O: '' },
    ...overrides,
  };
}

/** X wins on the top row: X 0, O 3, X 1, O 4, X 2. */
const X_WINS = [0, 3, 1, 4, 2];
/** X O X / X O O / O X X */
const DRAW = [0, 1, 2, 4, 3, 5, 7, 6, 8];

const localWin = (result: 'X' | 'O' | 'draw') =>
  ({ mode: 'local', result, difficulty: null }) as const;

function playAll(store: ReturnType<typeof createGameStore>, cells: readonly number[]) {
  for (const cell of cells) store.getState().play(cell);
}

describe('createGameStore', () => {
  it('starts with an empty game, X first, and no results', () => {
    const state = createGameStore(memoryStorage()).getState();
    expect(state.game).toEqual(createGame('X'));
    expect(state.records).toEqual([]);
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
    expect(store.getState().records).toEqual([localWin('X')]);
    expect(store.getState().game.moves).toEqual([]);
    expect(store.getState().lastEvent).toEqual({ type: 'restart', firstPlayer: 'X' });

    store.getState().play(0);
    store.getState().restart();
    expect(store.getState().records).toEqual([localWin('X')]);
  });

  it('clears the records but keeps the current game', () => {
    const store = createGameStore(memoryStorage());
    playAll(store, X_WINS);
    store.getState().restart();
    store.getState().play(4);
    store.getState().clearRecords();
    expect(store.getState().records).toEqual([]);
    expect(store.getState().game.moves).toEqual([4]);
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

  it('caps stored records', () => {
    const records = Array.from({ length: MAX_STORED_RESULTS }, () => localWin('draw'));
    const store = createGameStore(
      memoryStorage(stored(saved({ moves: X_WINS, cursor: 5, records }))),
    );
    store.getState().restart();
    expect(store.getState().records).toHaveLength(MAX_STORED_RESULTS);
    expect(store.getState().records.at(-1)).toEqual(localWin('X'));
  });
});

describe('playing against the computer', () => {
  function aiStore(firstPlayer: 'X' | 'O' = 'X') {
    const store = createGameStore(memoryStorage());
    store.getState().setFirstPlayer(firstPlayer);
    store.getState().setMode('ai');
    return store;
  }

  it('switching mode starts a new game and archives a finished one under the old mode', () => {
    const store = createGameStore(memoryStorage());
    playAll(store, X_WINS);
    store.getState().setMode('ai');
    expect(store.getState().mode).toBe('ai');
    expect(store.getState().game.moves).toEqual([]);
    expect(store.getState().records).toEqual([localWin('X')]);

    store.getState().setMode('ai');
    expect(store.getState().eventId).toBe(6); // five moves + one restart; the repeat is ignored
  });

  it('ignores the person’s clicks while it is the computer’s turn', () => {
    const store = aiStore();
    store.getState().play(4);
    expect(selectIsAiTurn(store.getState())).toBe(true);
    store.getState().play(0);
    expect(store.getState().game.moves).toEqual([4]);
  });

  it('applies the computer’s move only at the position it was asked about', () => {
    const store = aiStore();
    store.getState().play(4);
    store.getState().playAi(0, 0); // stale: asked before the person moved
    expect(store.getState().game.moves).toEqual([4]);

    store.getState().playAi(0, 1);
    expect(store.getState().game.moves).toEqual([4, 0]);
    expect(store.getState().lastEvent).toEqual({ type: 'played', player: 'O', cell: 0 });

    store.getState().playAi(8, 2); // not the computer's turn any more
    expect(store.getState().game.moves).toEqual([4, 0]);
  });

  it('does not take computer moves in two-player mode', () => {
    const store = createGameStore(memoryStorage());
    store.getState().play(4);
    store.getState().playAi(0, 1);
    expect(store.getState().game.moves).toEqual([4]);
  });

  it('undoes and redoes whole rounds: the computer’s reply and the person’s move', () => {
    const store = aiStore();
    store.getState().play(4);
    store.getState().playAi(0, 1);
    store.getState().play(8);
    store.getState().playAi(2, 3);

    store.getState().undo();
    expect(store.getState().game.cursor).toBe(2);
    store.getState().undo();
    expect(store.getState().game.cursor).toBe(0);
    expect(selectCanUndo(store.getState())).toBe(false);

    store.getState().redo();
    expect(store.getState().game.cursor).toBe(2);
    store.getState().redo();
    expect(store.getState().game.cursor).toBe(4);
    expect(selectCanRedo(store.getState())).toBe(false);
  });

  it('cannot undo the computer’s opening move', () => {
    const store = aiStore('O');
    expect(selectIsAiTurn(store.getState())).toBe(true);
    store.getState().playAi(4, 0);
    expect(selectCanUndo(store.getState())).toBe(false);
  });

  it('redoes to the end of a game the person won', () => {
    // X 0, O 3, X 1, O 4, X 2 (X wins); undo goes back to X's turn at move 4.
    const store = aiStore();
    for (const [index, cell] of X_WINS.entries()) {
      if (index % 2 === 0) store.getState().play(cell);
      else store.getState().playAi(cell as 3 | 4, index);
    }
    expect(store.getState().game.status.kind).toBe('won');
    store.getState().undo();
    expect(store.getState().game.cursor).toBe(4);
    expect(redoTarget(store.getState())).toBe(5);
  });

  it('records the difficulty with a finished game', () => {
    const store = aiStore();
    store.getState().setDifficulty('easy');
    // X 0, O 3, X 1, O 4, X 2: the person wins.
    X_WINS.forEach((cell, index) => {
      const { game } = store.getState();
      if (index % 2 === 0) store.getState().play(cell);
      else store.getState().playAi(cell as CellIndex, game.cursor);
    });
    store.getState().restart();
    expect(store.getState().records).toEqual([{ mode: 'ai', result: 'X', difficulty: 'easy' }]);
  });

  it('keeps the difficulty', () => {
    const store = aiStore();
    store.getState().setDifficulty('unbeatable');
    expect(store.getState().difficulty).toBe('unbeatable');
  });

  it('local mode undoes one move at a time', () => {
    const state = { mode: 'local' as const, game: replay([0, 1, 2], 'X') };
    expect(undoTarget(state)).toBe(2);
    expect(redoTarget({ ...state, game: jumpTo(state.game, 1) })).toBe(2);
    expect(redoTarget(state)).toBeNull();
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
      state: saved({ moves: [0, 4], cursor: 1 }),
      version: 4,
    });
  });

  it('restores a saved game by replaying its moves', () => {
    const storage = memoryStorage(
      stored(
        saved({
          firstPlayer: 'O',
          preferredFirstPlayer: 'O',
          mode: 'ai',
          difficulty: 'easy',
          moves: [0, 4, 8],
          cursor: 2,
          records: [localWin('X'), { mode: 'ai', result: 'O', difficulty: 'unbeatable' }],
        }),
      ),
    );
    const state = createGameStore(storage).getState();
    expect(state.game.board[0]).toBe('O');
    expect(state.game.board[4]).toBe('X');
    expect(state.game.board[8]).toBeNull();
    expect(state.game.moves).toEqual([0, 4, 8]);
    expect(state.mode).toBe('ai');
    expect(state.difficulty).toBe('easy');
    expect(state.records).toEqual([
      localWin('X'),
      { mode: 'ai', result: 'O', difficulty: 'unbeatable' },
    ]);
  });

  it('migrates version 1 data to the two-player score', () => {
    const v1 = {
      firstPlayer: 'X',
      preferredFirstPlayer: 'X',
      moves: [4],
      cursor: 1,
      results: ['X'],
    };
    const state = createGameStore(memoryStorage(stored(v1, 1))).getState();
    expect(state.game.moves).toEqual([4]);
    expect(state.mode).toBe('local');
    expect(state.difficulty).toBe('medium');
    expect(state.records).toEqual([localWin('X')]);
    expect(migratePersistedGame('junk', 1)).toBe('junk');
  });

  it('migrates version 2 results to records with an unknown difficulty', () => {
    const v2 = { ...saved(), records: undefined, results: { local: ['draw'], ai: ['O'] } };
    const state = createGameStore(memoryStorage(stored(v2, 2))).getState();
    expect(state.records).toEqual([
      localWin('draw'),
      { mode: 'ai', result: 'O', difficulty: null },
    ]);
  });

  it('leaves malformed version 2 results for the schema to reject', () => {
    expect(migratePersistedGame({ results: 'nope' }, 2)).toEqual({
      records: [],
      playerNames: { X: '', O: '' },
    });
  });

  it('upgrades a version 3 save, which had no player names', () => {
    const v3 = Object.fromEntries(
      Object.entries(saved({ moves: [0, 4], cursor: 2 })).filter(([key]) => key !== 'playerNames'),
    );
    const state = createGameStore(memoryStorage(stored(v3, 3))).getState();
    expect(state.playerNames).toEqual({ X: '', O: '' });
    expect(state.game.moves).toEqual([0, 4]);
  });

  it('saves and restores player names', () => {
    const storage = memoryStorage();
    createGameStore(storage).getState().setPlayerName('O', 'Grace');

    expect(createGameStore(storage).getState().playerNames).toEqual({ X: '', O: 'Grace' });
  });

  it.each([
    ['not an object', 'nonsense'],
    ['an unknown player', saved({ firstPlayer: 'Z' })],
    ['an unknown mode', saved({ mode: 'online' })],
    ['an off-board cell', saved({ moves: [9], cursor: 1 })],
    ['a cursor past the moves', saved({ moves: [0], cursor: 2 })],
    ['a repeated cell', saved({ moves: [0, 0], cursor: 2 })],
    ['moves after a win', saved({ moves: [...X_WINS, 5], cursor: 6 })],
    ['a name that is too long', saved({ playerNames: { X: 'a'.repeat(21), O: '' } })],
  ])('falls back to a new game when storage holds %s', (_label, state) => {
    const store = createGameStore(memoryStorage(stored(state)));
    expect(store.getState().game).toEqual(createGame('X'));
    expect(store.getState().records).toEqual([]);
  });

  it('restores a finished game', () => {
    expect(restorePersistedGame(saved({ moves: DRAW, cursor: 9 }))).toMatchObject({
      game: { status: { kind: 'draw' } },
    });
  });
});

describe('resultOf and selectScore', () => {
  it('maps a status to a result', () => {
    expect(resultOf(replay(X_WINS, 'X').status)).toBe('X');
    expect(resultOf(replay(DRAW, 'X').status)).toBe('draw');
    expect(resultOf(createGame('X').status)).toBeNull();
  });

  it('counts the current mode’s results and the current finished game', () => {
    const records = [
      localWin('O'),
      localWin('draw'),
      localWin('X'),
      { mode: 'ai', result: 'O', difficulty: 'easy' },
    ] as const;
    const base = { difficulty: 'medium', records } as const;
    expect(selectScore({ ...base, game: replay(X_WINS, 'X'), mode: 'local' })).toEqual({
      X: 2,
      O: 1,
      draw: 1,
    });
    expect(selectScore({ ...base, game: createGame('X'), mode: 'ai' })).toEqual({
      X: 0,
      O: 1,
      draw: 0,
    });
  });

  it('adds the current finished game to the records with its difficulty', () => {
    const state = {
      game: replay(DRAW, 'X'),
      mode: 'ai',
      difficulty: 'unbeatable',
      records: [],
    } as const;
    expect(selectRecords(state)).toEqual([
      { mode: 'ai', result: 'draw', difficulty: 'unbeatable' },
    ]);
    const unfinished = { ...state, game: createGame('X') };
    expect(selectRecords(unfinished)).toBe(unfinished.records);
  });
});

describe('player names', () => {
  it('starts without names and keeps each player’s name separately', () => {
    const store = createGameStore(memoryStorage());
    expect(store.getState().playerNames).toEqual({ X: '', O: '' });

    store.getState().setPlayerName('X', 'Ada');
    store.getState().setPlayerName('O', 'Grace');

    expect(store.getState().playerNames).toEqual({ X: 'Ada', O: 'Grace' });
  });

  it(`cuts names to ${String(PLAYER_NAME_MAX_LENGTH)} characters`, () => {
    const store = createGameStore(memoryStorage());
    store.getState().setPlayerName('X', 'a'.repeat(PLAYER_NAME_MAX_LENGTH + 5));

    expect(store.getState().playerNames.X).toHaveLength(PLAYER_NAME_MAX_LENGTH);
  });
});
