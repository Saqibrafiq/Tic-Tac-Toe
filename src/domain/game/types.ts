export type Player = 'X' | 'O';

/** An empty square is `null`; there is no third "player". */
export type Cell = Player | null;

/** Squares are numbered row by row: 0 1 2 / 3 4 5 / 6 7 8. */
export type CellIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/**
 * A fixed-length tuple, so indexing with a `CellIndex` is always defined even with
 * `noUncheckedIndexedAccess`.
 */
export type Board = readonly [Cell, Cell, Cell, Cell, Cell, Cell, Cell, Cell, Cell];

/** Three squares that win when they hold the same mark. */
export type Line = readonly [CellIndex, CellIndex, CellIndex];

export type GameStatus =
  | { readonly kind: 'in-progress'; readonly turn: Player }
  | { readonly kind: 'won'; readonly winner: Player; readonly line: Line }
  | { readonly kind: 'draw' };

/**
 * The move list is the source of truth. `cursor` is how many moves are applied: moves after the
 * cursor are the redo stack. `board` and `status` are derived from the applied moves on every
 * transition and are never edited directly.
 */
export interface GameState {
  readonly firstPlayer: Player;
  readonly moves: readonly CellIndex[];
  readonly cursor: number;
  readonly board: Board;
  readonly status: GameStatus;
}
