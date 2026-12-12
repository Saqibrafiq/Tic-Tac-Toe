import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { createGame, replay } from '../game/game';
import { createRandom, pickRandom } from './random';
import { chooseMove, decideMove, DIFFICULTIES, MEDIUM_BEST_MOVE_CHANCE } from './strategy';

/** A Random that returns the given values in turn. */
function sequence(...values: number[]) {
  let index = 0;
  return () => values[index++ % values.length] ?? 0;
}

describe('chooseMove', () => {
  it('Easy picks a random legal move without searching', () => {
    const game = replay([4], 'X');
    const decision = chooseMove(game, 'easy', sequence(0));
    expect(decision).toEqual({
      move: 0,
      source: 'random',
      stats: { nodes: 0, cutoffs: 0, cacheHits: 0 },
    });
  });

  it('Medium plays the best move when the roll is under the threshold', () => {
    const game = replay([0, 4, 1], 'X'); // O must block at 2
    const decision = chooseMove(game, 'medium', sequence(MEDIUM_BEST_MOVE_CHANCE - 0.01));
    expect(decision.move).toBe(2);
    expect(decision.source).toBe('search');
    expect(decision.stats.nodes).toBeGreaterThan(0);
  });

  it('Medium plays a random move otherwise', () => {
    const game = replay([0, 4, 1], 'X');
    const decision = chooseMove(game, 'medium', sequence(MEDIUM_BEST_MOVE_CHANCE, 0.99));
    expect(decision.source).toBe('random');
    expect(decision.move).toBe(7); // the last legal move in search order
  });

  it('Unbeatable always searches', () => {
    expect(chooseMove(createGame('O'), 'unbeatable', sequence(0)).move).toBe(4);
  });

  it('is repeatable with the same seed', () => {
    const game = replay([4], 'X');
    const moves = (seed: number) => {
      const random = createRandom(seed);
      return Array.from({ length: 20 }, () => chooseMove(game, 'medium', random).move);
    };
    expect(moves(42)).toEqual(moves(42));
    expect(new Set(moves(42)).size).toBeGreaterThan(1);
  });

  it('refuses a finished game', () => {
    expect(() => chooseMove(replay([0, 3, 1, 4, 2], 'X'), 'easy', sequence(0))).toThrow(RangeError);
  });

  it('always returns a legal move at every difficulty', () => {
    fc.assert(
      fc.property(
        fc.shuffledSubarray([0, 1, 2, 3, 4, 5, 6, 7, 8], { minLength: 0, maxLength: 8 }),
        fc.constantFrom(...DIFFICULTIES),
        fc.integer(),
        (cells, difficulty, seed) => {
          // Stop at the first finished position so the game is still playable.
          let game = createGame('X');
          for (const cell of cells) {
            const next = replay([...game.moves, cell], 'X');
            if (next.status.kind !== 'in-progress') break;
            game = next;
          }
          const { move } = chooseMove(game, difficulty, createRandom(seed));
          expect(game.board[move]).toBeNull();
        },
      ),
    );
  });
});

describe('random', () => {
  it('produces numbers in [0, 1)', () => {
    const random = createRandom(1);
    for (let i = 0; i < 1000; i += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('refuses to pick from an empty list', () => {
    expect(() => pickRandom([], createRandom(1))).toThrow(RangeError);
  });
});

describe('decideMove', () => {
  it('rebuilds the game from the request and is repeatable', () => {
    const request = { moves: [4], firstPlayer: 'X', difficulty: 'easy', seed: 7 } as const;
    expect(decideMove(request)).toEqual(decideMove(request));
    expect(decideMove({ ...request, moves: [0, 4, 1], difficulty: 'unbeatable' }).move).toBe(2);
  });

  it('rejects an illegal move list', () => {
    expect(() =>
      decideMove({ moves: [0, 0], firstPlayer: 'X', difficulty: 'easy', seed: 1 }),
    ).toThrow();
  });
});
