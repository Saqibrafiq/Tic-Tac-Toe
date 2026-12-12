import { z } from 'zod/mini';
import { createStore, type StoreApi } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { DIFFICULTIES, type Difficulty } from '@/domain/ai';
import {
  CELL_INDICES,
  type CellIndex,
  createGame,
  DEFAULT_FIRST_PLAYER,
  type GameAction,
  gameReducer,
  type GameState,
  type GameStatus,
  InvalidMoveError,
  type InvalidMoveReason,
  jumpTo,
  type Player,
  playerForMove,
  PLAYERS,
  replay,
} from '@/domain/game';

export type GameMode = 'local' | 'ai';
export type GameResult = Player | 'draw';

export const GAME_MODES: readonly GameMode[] = ['local', 'ai'];
/** Against the computer, the person always plays X and the computer O. */
export const HUMAN_PLAYER: Player = 'X';
const AI_PLAYER: Player = 'O';
const DEFAULT_DIFFICULTY: Difficulty = 'medium';

/** What just happened, for announcements and feedback animations. */
export type GameEvent =
  | { readonly type: 'played'; readonly player: Player; readonly cell: CellIndex }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' }
  | { readonly type: 'jump'; readonly cursor: number }
  | { readonly type: 'restart'; readonly firstPlayer: Player }
  | { readonly type: 'rejected'; readonly cell: number; readonly reason: InvalidMoveReason };

export interface GameStoreState {
  readonly game: GameState;
  readonly mode: GameMode;
  readonly difficulty: Difficulty;
  /** The first player for the next new game. */
  readonly preferredFirstPlayer: Player;
  /** Finished games per mode, archived when a new game starts. */
  readonly results: Readonly<Record<GameMode, readonly GameResult[]>>;
  readonly lastEvent: GameEvent | null;
  /** Increments on every event so identical events still trigger effects. */
  readonly eventId: number;

  /** A move by a person. Ignored while it is the computer's turn. */
  play: (cell: number) => void;
  /**
   * The computer's move, applied only if the game is still at `expectedCursor`, so an answer
   * that arrives after an undo or a new game is dropped.
   */
  playAi: (cell: CellIndex, expectedCursor: number) => void;
  undo: () => void;
  redo: () => void;
  jumpTo: (cursor: number) => void;
  restart: () => void;
  setFirstPlayer: (player: Player) => void;
  /** Switching mode starts a new game. */
  setMode: (mode: GameMode) => void;
  /** Applies from the computer's next move. */
  setDifficulty: (difficulty: Difficulty) => void;
}

export type GameStore = StoreApi<GameStoreState>;

type ModeState = Pick<GameStoreState, 'game' | 'mode'>;

export const GAME_STORAGE_KEY = 'tttlab-game';
const STORAGE_VERSION = 2;
/** Keeps storage bounded; older results are dropped first. */
export const MAX_STORED_RESULTS = 500;

const CELL_COUNT = CELL_INDICES.length;

function oneOf<T extends string>(values: readonly T[]) {
  return z.custom<T>(
    (value) => typeof value === 'string' && (values as readonly string[]).includes(value),
  );
}

const playerSchema = oneOf(PLAYERS);
const resultsSchema = z
  .array(z.union([playerSchema, z.literal('draw')]))
  .check(z.maxLength(MAX_STORED_RESULTS));

/** Shape of what is written to storage. Anything else is discarded on load. */
const persistedSchema = z
  .object({
    firstPlayer: playerSchema,
    preferredFirstPlayer: playerSchema,
    mode: oneOf(GAME_MODES),
    difficulty: oneOf(DIFFICULTIES),
    moves: z
      .array(z.int().check(z.minimum(0), z.maximum(CELL_COUNT - 1)))
      .check(z.maxLength(CELL_COUNT)),
    cursor: z.int().check(z.minimum(0)),
    results: z.object({ local: resultsSchema, ai: resultsSchema }),
  })
  .check(z.refine((data) => data.cursor <= data.moves.length, { error: 'cursor beyond moves' }));

type PersistedGame = z.infer<typeof persistedSchema>;

/** Version 1 had one list of results and no modes: keep it as the two-player score. */
export function migratePersistedGame(persisted: unknown, version: number): unknown {
  if (version === 1 && typeof persisted === 'object' && persisted !== null) {
    const { results, ...rest } = persisted as Record<string, unknown>;
    return {
      ...rest,
      mode: 'local',
      difficulty: DEFAULT_DIFFICULTY,
      results: { local: results, ai: [] },
    };
  }
  return persisted;
}

export function resultOf(status: GameStatus): GameResult | null {
  switch (status.kind) {
    case 'won':
      return status.winner;
    case 'draw':
      return 'draw';
    case 'in-progress':
      return null;
  }
}

/** True when the computer should move now. */
export function selectIsAiTurn({ game, mode }: ModeState) {
  return mode === 'ai' && game.status.kind === 'in-progress' && game.status.turn === AI_PLAYER;
}

/**
 * Where undo goes. Against the computer it steps back to the person's previous turn, undoing the
 * computer's reply too. Null when there is nothing to undo.
 */
export function undoTarget({ game, mode }: ModeState): number | null {
  for (let cursor = game.cursor - 1; cursor >= 0; cursor -= 1) {
    if (mode === 'local' || playerForMove(cursor, game.firstPlayer) === HUMAN_PLAYER) return cursor;
  }
  return null;
}

/** Where redo goes: the next turn of the person (or the end of the game). Null if nothing to redo. */
export function redoTarget({ game, mode }: ModeState): number | null {
  for (let cursor = game.cursor + 1; cursor < game.moves.length; cursor += 1) {
    if (mode === 'local' || playerForMove(cursor, game.firstPlayer) === HUMAN_PLAYER) return cursor;
  }
  return game.cursor < game.moves.length ? game.moves.length : null;
}

export const selectCanUndo = (state: ModeState) => undoTarget(state) !== null;
export const selectCanRedo = (state: ModeState) => redoTarget(state) !== null;

/**
 * Validates stored data and rebuilds the game by replaying its moves through the engine, so a
 * corrupted or tampered entry can never produce an impossible board. Returns null if invalid.
 */
export function restorePersistedGame(raw: unknown) {
  const parsed = persistedSchema.safeParse(raw);
  if (!parsed.success) return null;

  const { firstPlayer, moves, cursor, ...rest } = parsed.data;
  try {
    return { ...rest, game: jumpTo(replay(moves, firstPlayer), cursor) };
  } catch (error) {
    if (error instanceof InvalidMoveError) return null;
    throw error;
  }
}

export function createGameStore(storage: StateStorage = localStorage): GameStore {
  return createStore<GameStoreState>()(
    persist(
      (set, get) => {
        /** Applies an engine action; illegal moves become a `rejected` event instead of throwing. */
        function dispatch(action: GameAction, event: GameEvent) {
          const { game, eventId } = get();
          try {
            const next = gameReducer(game, action);
            if (next === game) return;
            set({ game: next, lastEvent: event, eventId: eventId + 1 });
          } catch (error) {
            if (!(error instanceof InvalidMoveError)) throw error;
            set({
              lastEvent: { type: 'rejected', cell: error.cell, reason: error.reason },
              eventId: eventId + 1,
            });
          }
        }

        function playFor(player: Player, cell: number) {
          dispatch({ type: 'play', cell }, { type: 'played', player, cell: cell as CellIndex });
        }

        return {
          game: createGame(DEFAULT_FIRST_PLAYER),
          mode: 'local',
          difficulty: DEFAULT_DIFFICULTY,
          preferredFirstPlayer: DEFAULT_FIRST_PLAYER,
          results: { local: [], ai: [] },
          lastEvent: null,
          eventId: 0,

          play: (cell) => {
            const state = get();
            if (selectIsAiTurn(state)) return;
            const { status } = state.game;
            playFor(status.kind === 'in-progress' ? status.turn : DEFAULT_FIRST_PLAYER, cell);
          },
          playAi: (cell, expectedCursor) => {
            const state = get();
            if (!selectIsAiTurn(state) || state.game.cursor !== expectedCursor) return;
            playFor(AI_PLAYER, cell);
          },
          undo: () => {
            const cursor = undoTarget(get());
            if (cursor !== null) dispatch({ type: 'jump', cursor }, { type: 'undo' });
          },
          redo: () => {
            const cursor = redoTarget(get());
            if (cursor !== null) dispatch({ type: 'jump', cursor }, { type: 'redo' });
          },
          jumpTo: (cursor) => {
            dispatch({ type: 'jump', cursor }, { type: 'jump', cursor });
          },
          restart: () => {
            const { game, mode, results, preferredFirstPlayer, eventId } = get();
            const finished = resultOf(game.status);
            set({
              game: createGame(preferredFirstPlayer),
              results: finished
                ? { ...results, [mode]: [...results[mode], finished].slice(-MAX_STORED_RESULTS) }
                : results,
              lastEvent: { type: 'restart', firstPlayer: preferredFirstPlayer },
              eventId: eventId + 1,
            });
          },
          setFirstPlayer: (player) => {
            set({ preferredFirstPlayer: player });
            // Nothing played yet: apply immediately. Otherwise it applies to the next game.
            if (get().game.moves.length === 0) get().restart();
          },
          setMode: (mode) => {
            if (mode === get().mode) return;
            // Archive the finished game under the mode it was played in, then start fresh.
            get().restart();
            set({ mode });
          },
          setDifficulty: (difficulty) => {
            set({ difficulty });
          },
        };
      },
      {
        name: GAME_STORAGE_KEY,
        version: STORAGE_VERSION,
        storage: createJSONStorage(() => storage),
        partialize: (state): PersistedGame => ({
          firstPlayer: state.game.firstPlayer,
          preferredFirstPlayer: state.preferredFirstPlayer,
          mode: state.mode,
          difficulty: state.difficulty,
          moves: [...state.game.moves],
          cursor: state.game.cursor,
          results: { local: [...state.results.local], ai: [...state.results.ai] },
        }),
        migrate: migratePersistedGame,
        merge: (persisted, current) => ({ ...current, ...restorePersistedGame(persisted) }),
      },
    ),
  );
}

/** Wins per player and draws in the current mode, including the current game once it has ended. */
export function selectScore(state: Pick<GameStoreState, 'game' | 'mode' | 'results'>) {
  const archived = state.results[state.mode];
  const current = resultOf(state.game.status);
  const all = current ? [...archived, current] : archived;
  return {
    X: all.filter((result) => result === 'X').length,
    O: all.filter((result) => result === 'O').length,
    draw: all.filter((result) => result === 'draw').length,
  };
}
