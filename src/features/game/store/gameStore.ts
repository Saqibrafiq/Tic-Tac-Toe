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

/** One finished game, kept for the score and the stats page. */
export interface GameRecord {
  readonly mode: GameMode;
  readonly result: GameResult;
  /**
   * The computer's difficulty when the game ended; null in two-player games and for games
   * saved before difficulties were recorded (storage version 2).
   */
  readonly difficulty: Difficulty | null;
}

export const GAME_MODES: readonly GameMode[] = ['local', 'ai'];
/** Against the computer, the person always plays X and the computer O. */
export const HUMAN_PLAYER: Player = 'X';
/** Two-player names, as typed; an empty name shows the mark (X or O) instead. */
export type PlayerNames = Readonly<Record<Player, string>>;
/** Long enough for a first name or nickname, short enough for the status line and score. */
export const PLAYER_NAME_MAX_LENGTH = 20;
const NO_NAMES: PlayerNames = { X: '', O: '' };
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
  /** Names for two-player games, kept between games. */
  readonly playerNames: PlayerNames;
  /** Finished games, oldest first, archived when a new game starts. */
  readonly records: readonly GameRecord[];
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
  /** Longer names are cut to PLAYER_NAME_MAX_LENGTH characters. */
  setPlayerName: (player: Player, name: string) => void;
  /** Forgets every finished game (the current game is kept). */
  clearRecords: () => void;
}

export type GameStore = StoreApi<GameStoreState>;

type ModeState = Pick<GameStoreState, 'game' | 'mode'>;

export const GAME_STORAGE_KEY = 'tttlab-game';
const STORAGE_VERSION = 4;
/** Keeps storage bounded; older results are dropped first. */
export const MAX_STORED_RESULTS = 500;

const CELL_COUNT = CELL_INDICES.length;

function oneOf<T extends string>(values: readonly T[]) {
  return z.custom<T>(
    (value) => typeof value === 'string' && (values as readonly string[]).includes(value),
  );
}

const playerSchema = oneOf(PLAYERS);
const resultSchema = z.union([playerSchema, z.literal('draw')]);
const recordsSchema = z
  .array(
    z.object({
      mode: oneOf(GAME_MODES),
      result: resultSchema,
      difficulty: z.nullable(oneOf(DIFFICULTIES)),
    }),
  )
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
    records: recordsSchema,
    playerNames: z.object({
      X: z.string().check(z.maxLength(PLAYER_NAME_MAX_LENGTH)),
      O: z.string().check(z.maxLength(PLAYER_NAME_MAX_LENGTH)),
    }),
  })
  .check(z.refine((data) => data.cursor <= data.moves.length, { error: 'cursor beyond moves' }));

type PersistedGame = z.infer<typeof persistedSchema>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/**
 * Upgrades older saves step by step. Version 1 had one list of results and no modes (kept as the
 * two-player score); version 2 kept results per mode without the difficulty, which stays unknown;
 * version 3 had no player names.
 * Anything malformed is left for the schema to reject.
 */
export function migratePersistedGame(persisted: unknown, version: number): unknown {
  if (!isRecord(persisted)) return persisted;
  let data = persisted;
  if (version <= 1) {
    const { results, ...rest } = data;
    data = {
      ...rest,
      mode: 'local',
      difficulty: DEFAULT_DIFFICULTY,
      results: { local: results, ai: [] },
    };
  }
  if (version <= 2) {
    const { results, ...rest } = data;
    const byMode = isRecord(results) ? results : {};
    const toRecords = (mode: GameMode) =>
      asArray(byMode[mode]).map((result) => ({ mode, result, difficulty: null }));
    data = { ...rest, records: [...toRecords('local'), ...toRecords('ai')] };
  }
  if (version <= 3) {
    data = { ...data, playerNames: NO_NAMES };
  }
  return data;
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
          playerNames: NO_NAMES,
          records: [],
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
            const { records, preferredFirstPlayer, eventId } = get();
            const finished = currentRecord(get());
            set({
              game: createGame(preferredFirstPlayer),
              records: finished ? [...records, finished].slice(-MAX_STORED_RESULTS) : records,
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
          setPlayerName: (player, name) => {
            set({
              playerNames: {
                ...get().playerNames,
                [player]: name.slice(0, PLAYER_NAME_MAX_LENGTH),
              },
            });
          },
          clearRecords: () => {
            set({ records: [] });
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
          records: [...state.records],
          playerNames: { ...state.playerNames },
        }),
        migrate: migratePersistedGame,
        merge: (persisted, current) => ({ ...current, ...restorePersistedGame(persisted) }),
      },
    ),
  );
}

type RecordState = Pick<GameStoreState, 'game' | 'mode' | 'difficulty' | 'records'>;

/** The current game as a record once it has ended, else null. */
function currentRecord({
  game,
  mode,
  difficulty,
}: Omit<RecordState, 'records'>): GameRecord | null {
  const result = resultOf(game.status);
  if (!result) return null;
  return { mode, result, difficulty: mode === 'ai' ? difficulty : null };
}

/** Every finished game, including the current one once it has ended. */
export function selectRecords(state: RecordState): readonly GameRecord[] {
  const current = currentRecord(state);
  return current ? [...state.records, current] : state.records;
}

/** Wins per player and draws in the current mode, including the current game once it has ended. */
export function selectScore(state: RecordState) {
  const all = selectRecords(state)
    .filter((record) => record.mode === state.mode)
    .map((record) => record.result);
  return {
    X: all.filter((result) => result === 'X').length,
    O: all.filter((result) => result === 'O').length,
    draw: all.filter((result) => result === 'draw').length,
  };
}
