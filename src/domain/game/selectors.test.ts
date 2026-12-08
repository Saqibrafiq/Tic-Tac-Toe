import { describe, expect, it } from 'vitest';

import { createGame, replay, undo } from './game';
import {
  selectBoard,
  selectCanRedo,
  selectCanUndo,
  selectCurrentPlayer,
  selectIsOver,
  selectMoveHistory,
  selectStatus,
  selectWinningLine,
} from './selectors';

describe('selectors', () => {
  const fresh = createGame();
  const midGame = replay([0, 4]);
  const won = replay([0, 3, 1, 4, 2]);

  it('expose board and status', () => {
    expect(selectBoard(midGame)).toBe(midGame.board);
    expect(selectStatus(midGame)).toBe(midGame.status);
  });

  it('know whose turn it is, and that nobody moves after the end', () => {
    expect(selectCurrentPlayer(midGame)).toBe('X');
    expect(selectCurrentPlayer(won)).toBeNull();
    expect(selectIsOver(midGame)).toBe(false);
    expect(selectIsOver(won)).toBe(true);
  });

  it('return the winning line only for a win', () => {
    expect(selectWinningLine(won)).toEqual([0, 1, 2]);
    expect(selectWinningLine(midGame)).toBeNull();
  });

  it('report undo and redo availability', () => {
    expect(selectCanUndo(fresh)).toBe(false);
    expect(selectCanUndo(midGame)).toBe(true);
    expect(selectCanRedo(midGame)).toBe(false);
    expect(selectCanRedo(undo(midGame))).toBe(true);
  });

  it('list the move history with players and undone moves', () => {
    expect(selectMoveHistory(undo(replay([0, 4], 'O')))).toEqual([
      { number: 1, player: 'O', cell: 0, applied: true },
      { number: 2, player: 'X', cell: 4, applied: false },
    ]);
  });
});
