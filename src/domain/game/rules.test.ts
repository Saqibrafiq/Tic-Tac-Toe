import { describe, expect, it } from 'vitest';

import { CELL_INDICES, EMPTY_BOARD, WINNING_LINES } from './constants';
import {
  boardAfter,
  emptyCells,
  evaluate,
  findWinningLine,
  isCellIndex,
  opponentOf,
  placeMark,
  playerForMove,
} from './rules';
import type { Board, Cell } from './types';

/** Builds a board from a 9-character picture such as `'XO.X.O..X'`. */
function board(picture: string): Board {
  const cells = Array.from(picture, (char): Cell => (char === 'X' || char === 'O' ? char : null));
  return cells as unknown as Board;
}

describe('isCellIndex', () => {
  it.each(CELL_INDICES)('accepts %i', (cell) => {
    expect(isCellIndex(cell)).toBe(true);
  });

  it.each([-1, 9, 1.5, Number.NaN, Number.POSITIVE_INFINITY])('rejects %d', (value) => {
    expect(isCellIndex(value)).toBe(false);
  });
});

describe('opponentOf / playerForMove', () => {
  it('swaps players', () => {
    expect(opponentOf('X')).toBe('O');
    expect(opponentOf('O')).toBe('X');
  });

  it('alternates starting with the first player', () => {
    expect([0, 1, 2, 3].map((n) => playerForMove(n, 'O'))).toEqual(['O', 'X', 'O', 'X']);
  });
});

describe('placeMark', () => {
  it('returns a new board and leaves the original untouched', () => {
    const before = Object.freeze([...EMPTY_BOARD]) as unknown as Board;
    const after = placeMark(before, 4, 'X');

    expect(after[4]).toBe('X');
    expect(before[4]).toBeNull();
    expect(after).not.toBe(before);
  });
});

describe('emptyCells', () => {
  it('lists the free squares in order', () => {
    expect(emptyCells(board('XO.X.O..X'))).toEqual([2, 4, 6, 7]);
  });
});

describe('findWinningLine', () => {
  it.each(WINNING_LINES.flatMap((line) => (['X', 'O'] as const).map((p) => [p, line] as const)))(
    '%s wins on %j',
    (player, line) => {
      const won = line.reduce<Board>((b, cell) => placeMark(b, cell, player), EMPTY_BOARD);

      expect(findWinningLine(won)).toEqual({ winner: player, line });
    },
  );

  it('returns null without three in a row', () => {
    expect(findWinningLine(board('XOXXOOOXX'))).toBeNull();
    expect(findWinningLine(EMPTY_BOARD)).toBeNull();
  });
});

describe('evaluate', () => {
  it('reports the next turn while the game is open', () => {
    expect(evaluate(EMPTY_BOARD, 'O')).toEqual({ kind: 'in-progress', turn: 'O' });
  });

  it('reports a win with its line', () => {
    expect(evaluate(board('XXXOO....'), 'O')).toEqual({
      kind: 'won',
      winner: 'X',
      line: [0, 1, 2],
    });
  });

  it('reports a draw on a full board with no line', () => {
    expect(evaluate(board('XOXXOOOXX'), 'O')).toEqual({ kind: 'draw' });
  });

  it('prefers a win over a draw when the last move fills the board', () => {
    expect(evaluate(board('XOXOXOOXX'), 'O')).toMatchObject({ kind: 'won', winner: 'X' });
  });
});

describe('boardAfter', () => {
  it('applies only the first `count` moves', () => {
    expect(boardAfter([4, 0, 8], 2, 'X')).toEqual(board('O...X....'));
  });
});
