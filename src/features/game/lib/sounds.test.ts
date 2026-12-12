import { describe, expect, it } from 'vitest';

import { createGame, replay } from '@/domain/game';

import { soundFor } from './sounds';

const X_WINS = [0, 3, 1, 4, 2];
const O_WINS = [3, 0, 4, 1, 8, 2];
const DRAW = [0, 1, 2, 4, 3, 5, 7, 6, 8];

describe('soundFor', () => {
  const played = { type: 'played', player: 'X', cell: 0 } as const;

  it('plays a tone per player for an ordinary move', () => {
    const game = replay([0], 'X');
    expect(soundFor(played, { game, mode: 'local' })).toBe('move-x');
    expect(soundFor({ ...played, player: 'O' }, { game, mode: 'local' })).toBe('move-o');
  });

  it('marks the end of a game from the person’s point of view', () => {
    expect(soundFor(played, { game: replay(X_WINS, 'X'), mode: 'ai' })).toBe('win');
    expect(soundFor(played, { game: replay(O_WINS, 'X'), mode: 'ai' })).toBe('loss');
    expect(soundFor(played, { game: replay(O_WINS, 'X'), mode: 'local' })).toBe('win');
    expect(soundFor(played, { game: replay(DRAW, 'X'), mode: 'local' })).toBe('draw');
  });

  it('buzzes for a rejected move and stays silent when moving through history', () => {
    const game = createGame('X');
    expect(
      soundFor({ type: 'rejected', cell: 0, reason: 'occupied' }, { game, mode: 'local' }),
    ).toBe('invalid');
    for (const event of [
      { type: 'undo' },
      { type: 'redo' },
      { type: 'jump', cursor: 0 },
      { type: 'restart', firstPlayer: 'X' },
    ] as const) {
      expect(soundFor(event, { game, mode: 'local' })).toBeNull();
    }
  });
});
