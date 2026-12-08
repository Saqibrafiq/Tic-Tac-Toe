import { createGame, jumpTo, play, redo, undo } from './game';
import type { GameState, Player } from './types';

export type GameAction =
  | { readonly type: 'play'; readonly cell: number }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' }
  | { readonly type: 'jump'; readonly cursor: number }
  | { readonly type: 'restart'; readonly firstPlayer?: Player };

/**
 * Single entry point for state transitions, so adapters (the store, the AI, a future server)
 * all apply moves the same way.
 * @throws {InvalidMoveError} for an illegal `play`.
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'play':
      return play(state, action.cell);
    case 'undo':
      return undo(state);
    case 'redo':
      return redo(state);
    case 'jump':
      return jumpTo(state, action.cursor);
    case 'restart':
      return createGame(action.firstPlayer ?? state.firstPlayer);
    default: {
      const unhandled: never = action;
      throw new Error(`Unhandled game action: ${JSON.stringify(unhandled)}`);
    }
  }
}
