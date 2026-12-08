import { CELL_INDICES, EMPTY_BOARD, WINNING_LINES } from './constants';
import type { Board, CellIndex, GameStatus, Line, Player } from './types';

export function isCellIndex(value: number): value is CellIndex {
  return (CELL_INDICES as readonly number[]).includes(value);
}

export function opponentOf(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

/** The player who makes move number `moveNumber` (0-based). */
export function playerForMove(moveNumber: number, firstPlayer: Player): Player {
  return moveNumber % 2 === 0 ? firstPlayer : opponentOf(firstPlayer);
}

export function placeMark(board: Board, cell: CellIndex, player: Player): Board {
  // `Array.prototype.with` keeps the length but widens the tuple type to an array.
  return board.with(cell, player) as unknown as Board;
}

export function emptyCells(board: Board): CellIndex[] {
  return CELL_INDICES.filter((cell) => board[cell] === null);
}

export function findWinningLine(board: Board): { winner: Player; line: Line } | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark !== null && mark === board[b] && mark === board[c]) {
      return { winner: mark, line };
    }
  }
  return null;
}

/** The status of `board` when `turn` is the player to move next. */
export function evaluate(board: Board, turn: Player): GameStatus {
  const win = findWinningLine(board);
  if (win) {
    return { kind: 'won', winner: win.winner, line: win.line };
  }
  if (emptyCells(board).length === 0) {
    return { kind: 'draw' };
  }
  return { kind: 'in-progress', turn };
}

/** Builds the board for the first `count` moves. Assumes the moves are already validated. */
export function boardAfter(moves: readonly CellIndex[], count: number, firstPlayer: Player): Board {
  return moves
    .slice(0, count)
    .reduce<Board>(
      (board, cell, moveNumber) => placeMark(board, cell, playerForMove(moveNumber, firstPlayer)),
      EMPTY_BOARD,
    );
}
