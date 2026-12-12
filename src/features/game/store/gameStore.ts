import { z } from 'zod/mini';
import { createStore, type StoreApi } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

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
  PLAYERS,
  replay,
} from '@/domain/game';

export type GameResult = Player | 'draw';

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
  /** The first player for the next new game. */
  readonly preferredFirstPlayer: Player;
  /** Results of finished games that have been archived by starting a new one. */
  readonly results: readonly GameResult[];
  readonly lastEvent: GameEvent | null;
  /** Increments on every event so identical events still trigger effects. */
  readonly eventId: number;

  play: (cell: number) => void;
  undo: () => void;
  redo: () => void;
  jumpTo: (cursor: number) => void;
  restart: () => void;
  setFirstPlayer: (player: Player) => void;
}

export type GameStore = StoreApi<GameStoreState>;

export const GAME_STORAGE_KEY = 'tttlab-game';
const STORAGE_VERSION = 1;
/** Keeps storage bounded; older results are dropped first. */
export const MAX_STORED_RESULTS = 500;

const playerSchema = z.custom<Player>(
  (value) => typeof value === 'string' && (PLAYERS as readonly string[]).includes(value),
);

const CELL_COUNT = CELL_INDICES.length;

/** Shape of what is written to storage. Anything else is discarded on load. */
const persistedSchema = z
  .object({
    firstPlayer: playerSchema,
    preferredFirstPlayer: playerSchema,
    moves: z
      .array(z.int().check(z.minimum(0), z.maximum(CELL_COUNT - 1)))
      .check(z.maxLength(CELL_COUNT)),
    cursor: z.int().check(z.minimum(0)),
    results: z
      .array(z.union([playerSchema, z.literal('draw')]))
      .check(z.maxLength(MAX_STORED_RESULTS)),
  })
  .check(z.refine((data) => data.cursor <= data.moves.length, { error: 'cursor beyond moves' }));

type PersistedGame = z.infer<typeof persistedSchema>;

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

/**
 * Validates stored data and rebuilds the game by replaying its moves through the engine, so a
 * corrupted or tampered entry can never produce an impossible board. Returns null if invalid.
 */
export function restorePersistedGame(raw: unknown) {
  const parsed = persistedSchema.safeParse(raw);
  if (!parsed.success) return null;

  const { firstPlayer, preferredFirstPlayer, moves, cursor, results } = parsed.data;
  try {
    return {
      game: jumpTo(replay(moves, firstPlayer), cursor),
      preferredFirstPlayer,
      results,
    };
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

        return {
          game: createGame(DEFAULT_FIRST_PLAYER),
          preferredFirstPlayer: DEFAULT_FIRST_PLAYER,
          results: [],
          lastEvent: null,
          eventId: 0,

          play: (cell) => {
            const { status } = get().game;
            const player = status.kind === 'in-progress' ? status.turn : DEFAULT_FIRST_PLAYER;
            dispatch({ type: 'play', cell }, { type: 'played', player, cell: cell as CellIndex });
          },
          undo: () => {
            dispatch({ type: 'undo' }, { type: 'undo' });
          },
          redo: () => {
            dispatch({ type: 'redo' }, { type: 'redo' });
          },
          jumpTo: (cursor) => {
            dispatch({ type: 'jump', cursor }, { type: 'jump', cursor });
          },
          restart: () => {
            const { game, results, preferredFirstPlayer, eventId } = get();
            const finished = resultOf(game.status);
            set({
              game: createGame(preferredFirstPlayer),
              results: finished ? [...results, finished].slice(-MAX_STORED_RESULTS) : results,
              lastEvent: { type: 'restart', firstPlayer: preferredFirstPlayer },
              eventId: eventId + 1,
            });
          },
          setFirstPlayer: (player) => {
            set({ preferredFirstPlayer: player });
            // Nothing played yet: apply immediately. Otherwise it applies to the next game.
            if (get().game.moves.length === 0) get().restart();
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
          moves: [...state.game.moves],
          cursor: state.game.cursor,
          results: [...state.results],
        }),
        merge: (persisted, current) => ({ ...current, ...restorePersistedGame(persisted) }),
      },
    ),
  );
}

/** Wins per player and draws, including the current game once it has ended. */
export function selectScore(state: Pick<GameStoreState, 'game' | 'results'>) {
  const current = resultOf(state.game.status);
  const all = current ? [...state.results, current] : state.results;
  return {
    X: all.filter((result) => result === 'X').length,
    O: all.filter((result) => result === 'O').length,
    draw: all.filter((result) => result === 'draw').length,
  };
}
