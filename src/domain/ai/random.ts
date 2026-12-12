import type { Random } from './types';

const UINT32 = 2 ** 32;

/**
 * Mulberry32: a tiny, fast seeded PRNG. Not for security; it only makes AI choices repeatable
 * (same seed, same game) so tests are deterministic.
 */
export function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32;
  };
}

/** A uniformly random item. @throws {RangeError} for an empty list. */
export function pickRandom<T>(items: readonly T[], random: Random): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) {
    throw new RangeError('Cannot pick from an empty list');
  }
  return item;
}
