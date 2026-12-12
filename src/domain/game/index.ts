// Public API of the game engine. Code outside src/domain imports from here only (lint-enforced).
// Only what the app uses is exported; widen it when a new consumer needs more.
export { CELL_INDICES, DEFAULT_FIRST_PLAYER, PLAYERS } from './constants';
export { InvalidMoveError, type InvalidMoveReason } from './errors';
export { createGame, jumpTo, replay } from './game';
export { type GameAction, gameReducer } from './reducer';
export { isCellIndex } from './rules';
export { selectCanRedo, selectCanUndo, selectMoveHistory } from './selectors';
export type { CellIndex, GameState, GameStatus, Line, Player } from './types';
