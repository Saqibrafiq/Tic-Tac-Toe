import type { Board, CellIndex, Line, Player } from './types';

export const PLAYERS: readonly Player[] = ['X', 'O'];

export const DEFAULT_FIRST_PLAYER: Player = 'X';

export const CELL_INDICES: readonly CellIndex[] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export const EMPTY_BOARD: Board = [null, null, null, null, null, null, null, null, null];

export const WINNING_LINES: readonly Line[] = [
  // rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // columns
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // diagonals
  [0, 4, 8],
  [2, 4, 6],
];
