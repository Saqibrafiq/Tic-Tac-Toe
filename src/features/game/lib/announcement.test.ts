import i18next from 'i18next';
import { describe, expect, it } from 'vitest';

import { createGame, jumpTo, replay } from '@/domain/game';

import { announcementFor } from './announcement';

const t = i18next.t.bind(i18next);

describe('announcementFor', () => {
  it('describes a move and whose turn is next', () => {
    expect(announcementFor(t, { type: 'played', player: 'X', cell: 4 }, replay([4], 'X'))).toBe(
      'X played center. O to move.',
    );
  });

  it('announces a win and a draw', () => {
    expect(
      announcementFor(t, { type: 'played', player: 'X', cell: 2 }, replay([0, 3, 1, 4, 2], 'X')),
    ).toBe('X played top right. X wins.');
    expect(
      announcementFor(
        t,
        { type: 'played', player: 'X', cell: 8 },
        replay([0, 1, 2, 4, 3, 5, 7, 6, 8], 'X'),
      ),
    ).toBe('X played bottom right. It’s a draw.');
  });

  it('describes undo, redo and jumps', () => {
    const game = replay([0, 4], 'X');
    expect(announcementFor(t, { type: 'undo' }, jumpTo(game, 1))).toBe('Move undone. O to move.');
    expect(announcementFor(t, { type: 'redo' }, game)).toBe('Move redone. X to move.');
    expect(announcementFor(t, { type: 'jump', cursor: 0 }, jumpTo(game, 0))).toBe(
      'Back to the start. X to move.',
    );
    expect(announcementFor(t, { type: 'jump', cursor: 1 }, jumpTo(game, 1))).toBe(
      'Back to move 1. O to move.',
    );
  });

  it('announces a new game', () => {
    expect(announcementFor(t, { type: 'restart', firstPlayer: 'O' }, createGame('O'))).toBe(
      'New game. O starts.',
    );
  });

  it('explains rejected moves', () => {
    const game = replay([0], 'X');
    expect(announcementFor(t, { type: 'rejected', cell: 0, reason: 'occupied' }, game)).toBe(
      'top left is already taken.',
    );
    expect(announcementFor(t, { type: 'rejected', cell: 0, reason: 'game-over' }, game)).toBe(
      'The game is over. Start a new game to play again.',
    );
    expect(announcementFor(t, { type: 'rejected', cell: 9, reason: 'out-of-range' }, game)).toBe(
      '',
    );
  });
});
