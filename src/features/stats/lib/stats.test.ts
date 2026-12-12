import { describe, expect, it } from 'vitest';

import { DIFFICULTIES } from '@/domain/ai';

import { streaks, tally, tallyByDifficulty, tallyLocal, winRate } from './stats';

describe('tally and winRate', () => {
  it('counts each outcome', () => {
    const result = tally(['win', 'loss', 'win', 'draw']);
    expect(result).toEqual({ games: 4, wins: 2, losses: 1, draws: 1 });
    expect(winRate(result)).toBe(0.5);
  });

  it('has no win rate before any game', () => {
    expect(winRate(tally([]))).toBeNull();
  });
});

describe('streaks', () => {
  it('reports the current run and the best run of wins', () => {
    expect(streaks(['win', 'win', 'win', 'loss', 'win', 'draw', 'draw'])).toEqual({
      current: { outcome: 'draw', length: 2 },
      bestWin: 3,
    });
  });

  it('has no current streak before any game', () => {
    expect(streaks([])).toEqual({ current: null, bestWin: 0 });
  });
});

describe('tallyByDifficulty', () => {
  it('lists every difficulty and adds older games without one only when there are any', () => {
    const rows = tallyByDifficulty(
      [
        { outcome: 'win', difficulty: 'easy' },
        { outcome: 'loss', difficulty: 'unbeatable' },
      ],
      DIFFICULTIES,
    );
    expect(rows.map((row) => row.difficulty)).toEqual(['easy', 'medium', 'unbeatable']);
    expect(rows[0]?.tally.wins).toBe(1);

    const withOlder = tallyByDifficulty([{ outcome: 'draw', difficulty: null }], DIFFICULTIES);
    expect(withOlder.at(-1)).toEqual({
      difficulty: null,
      tally: { games: 1, wins: 0, losses: 0, draws: 1 },
    });
  });
});

describe('tallyLocal', () => {
  it('counts wins per player and draws', () => {
    expect(tallyLocal(['X', 'O', 'X', 'draw'])).toEqual({ X: 2, O: 1, draw: 1 });
  });
});
