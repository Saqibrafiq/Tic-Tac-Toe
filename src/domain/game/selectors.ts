import { playerForMove } from './rules';
import type { CellIndex, GameState, Player } from './types';

export interface MoveRecord {
  /** 1-based move number, as shown to players. */
  readonly number: number;
  readonly player: Player;
  readonly cell: CellIndex;
  /** False for moves that were undone and can be redone. */
  readonly applied: boolean;
}

export const selectBoard = (state: GameState) => state.board;

export const selectStatus = (state: GameState) => state.status;

export const selectIsOver = (state: GameState) => state.status.kind !== 'in-progress';

/** The player to move, or `null` once the game is over. */
export const selectCurrentPlayer = (state: GameState): Player | null =>
  state.status.kind === 'in-progress' ? state.status.turn : null;

export const selectWinningLine = (state: GameState) =>
  state.status.kind === 'won' ? state.status.line : null;

export const selectCanUndo = (state: GameState) => state.cursor > 0;

export const selectCanRedo = (state: GameState) => state.cursor < state.moves.length;

/** Every recorded move, including undone ones, for a move-history list. */
export const selectMoveHistory = (state: GameState): MoveRecord[] =>
  state.moves.map((cell, index) => ({
    number: index + 1,
    player: playerForMove(index, state.firstPlayer),
    cell,
    applied: index < state.cursor,
  }));
