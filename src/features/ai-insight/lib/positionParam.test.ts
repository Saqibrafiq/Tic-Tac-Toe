import { describe, expect, it } from 'vitest';

import { decodePosition, encodeMoves } from './positionParam';

describe('position URL parameters', () => {
  it('round-trips moves as digits', () => {
    expect(encodeMoves([4, 0, 2])).toBe('402');
    expect(decodePosition('402', 'O')).toEqual({ moves: [4, 0, 2], firstPlayer: 'O' });
    expect(decodePosition(8, 'X')).toEqual({ moves: [8], firstPlayer: 'X' });
  });

  it.each([
    ['missing moves', undefined],
    ['a non-digit', '4a'],
    ['an off-board digit', '49'],
    ['a repeated cell', '44'],
    ['moves after a win', '0314256'],
  ])('falls back to an empty board for %s', (_label, moves) => {
    expect(decodePosition(moves, 'O')).toEqual({ moves: [], firstPlayer: 'O' });
  });

  it('defaults the first player to X', () => {
    expect(decodePosition('', 'Z').firstPlayer).toBe('X');
  });
});
