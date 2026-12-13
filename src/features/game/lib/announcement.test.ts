import i18next from 'i18next';
import { describe, expect, it } from 'vitest';

import { createGame, jumpTo, replay } from '@/domain/game';

import { announcementFor, playerName, statusText } from './announcement';

const t = i18next.t.bind(i18next);

describe('announcementFor', () => {
  it('describes a move and whose turn is next', () => {
    expect(
      announcementFor(t, { type: 'played', player: 'X', cell: 4 }, replay([4], 'X'), 'local'),
    ).toBe('X played center. O to move.');
  });

  it('announces a win and a draw', () => {
    expect(
      announcementFor(
        t,
        { type: 'played', player: 'X', cell: 2 },
        replay([0, 3, 1, 4, 2], 'X'),
        'local',
      ),
    ).toBe('X played top right. X wins.');
    expect(
      announcementFor(
        t,
        { type: 'played', player: 'X', cell: 8 },
        replay([0, 1, 2, 4, 3, 5, 7, 6, 8], 'X'),
        'local',
      ),
    ).toBe('X played bottom right. It’s a draw.');
  });

  it('describes undo, redo and jumps', () => {
    const game = replay([0, 4], 'X');
    expect(announcementFor(t, { type: 'undo' }, jumpTo(game, 1), 'local')).toBe(
      'Move undone. O to move.',
    );
    expect(announcementFor(t, { type: 'redo' }, game, 'local')).toBe('Move redone. X to move.');
    expect(announcementFor(t, { type: 'jump', cursor: 0 }, jumpTo(game, 0), 'local')).toBe(
      'Back to the start. X to move.',
    );
    expect(announcementFor(t, { type: 'jump', cursor: 1 }, jumpTo(game, 1), 'local')).toBe(
      'Back to move 1. O to move.',
    );
  });

  it('announces a new game', () => {
    expect(
      announcementFor(t, { type: 'restart', firstPlayer: 'O' }, createGame('O'), 'local'),
    ).toBe('New game. O starts.');
  });

  it('explains rejected moves', () => {
    const game = replay([0], 'X');
    expect(
      announcementFor(t, { type: 'rejected', cell: 0, reason: 'occupied' }, game, 'local'),
    ).toBe('top left is already taken.');
    expect(
      announcementFor(t, { type: 'rejected', cell: 0, reason: 'game-over' }, game, 'local'),
    ).toBe('The game is over. Start a new game to play again.');
    expect(
      announcementFor(t, { type: 'rejected', cell: 9, reason: 'out-of-range' }, game, 'local'),
    ).toBe('');
  });
});

describe('against the computer', () => {
  it('speaks of “you” and “the computer”', () => {
    expect(
      announcementFor(t, { type: 'played', player: 'X', cell: 4 }, replay([4], 'X'), 'ai'),
    ).toBe('You played center. Computer’s turn.');
    expect(
      announcementFor(t, { type: 'played', player: 'O', cell: 0 }, replay([4, 0], 'X'), 'ai'),
    ).toBe('Computer played top left. Your move.');
    expect(
      announcementFor(
        t,
        { type: 'played', player: 'X', cell: 2 },
        replay([0, 3, 1, 4, 2], 'X'),
        'ai',
      ),
    ).toBe('You played top right. You win!');
    expect(
      announcementFor(
        t,
        { type: 'played', player: 'O', cell: 2 },
        replay([3, 0, 4, 1, 8, 2], 'X'),
        'ai',
      ),
    ).toBe('Computer played top right. Computer wins.');
  });

  it('announces who starts a new game', () => {
    expect(announcementFor(t, { type: 'restart', firstPlayer: 'X' }, createGame('X'), 'ai')).toBe(
      'New game. You start.',
    );
    expect(announcementFor(t, { type: 'restart', firstPlayer: 'O' }, createGame('O'), 'ai')).toBe(
      'New game. Computer starts.',
    );
  });
});

describe('statusText', () => {
  it('describes the game in both modes', () => {
    expect(statusText(t, createGame('X').status, 'local')).toBe('X to move');
    expect(statusText(t, createGame('X').status, 'ai')).toBe('Your move');
    expect(statusText(t, createGame('O').status, 'ai')).toBe('Computer is thinking…');
    expect(statusText(t, replay([0, 3, 1, 4, 2], 'X').status, 'local')).toBe('X wins');
    expect(statusText(t, replay([0, 3, 1, 4, 2], 'X').status, 'ai')).toBe('You win');
    expect(statusText(t, replay([3, 0, 4, 1, 8, 2], 'X').status, 'ai')).toBe('Computer wins');
    expect(statusText(t, replay([0, 1, 2, 4, 3, 5, 7, 6, 8], 'X').status, 'ai')).toBe('Draw');
  });
});

describe('player names', () => {
  const names = { X: 'Ada', O: '  ' } as const;

  it('uses a typed name in two-player games and the mark when it is blank', () => {
    expect(playerName(t, 'X', names)).toBe('Ada');
    expect(playerName(t, 'O', names)).toBe('O');
    expect(statusText(t, createGame('X').status, 'local', names)).toBe('Ada to move');
    expect(
      announcementFor(
        t,
        { type: 'played', player: 'X', cell: 4 },
        replay([4], 'X'),
        'local',
        names,
      ),
    ).toBe('Ada played center. O to move.');
    expect(
      announcementFor(t, { type: 'restart', firstPlayer: 'X' }, createGame('X'), 'local', names),
    ).toBe('New game. Ada starts.');
    expect(statusText(t, replay([0, 3, 1, 4, 2], 'X').status, 'local', names)).toBe('Ada wins');
  });

  it('ignores names against the computer', () => {
    expect(statusText(t, createGame('X').status, 'ai', names)).toBe('Your move');
  });
});
