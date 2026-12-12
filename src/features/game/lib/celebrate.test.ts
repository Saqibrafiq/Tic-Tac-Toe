import confetti from 'canvas-confetti';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { celebrate } from './celebrate';

vi.mock('canvas-confetti', () => ({ default: vi.fn(() => Promise.resolve()) }));

describe('celebrate', () => {
  beforeEach(() => {
    document.documentElement.style.setProperty('--player-x', '#0e7490');
  });

  it('fires confetti in the winner’s colour and respects reduced motion', async () => {
    await celebrate('X');
    expect(confetti).toHaveBeenCalledWith(
      expect.objectContaining({ colors: ['#0e7490'], disableForReducedMotion: true }),
    );
  });

  it('falls back to the default colours when the token is missing', async () => {
    await celebrate('O');
    expect(vi.mocked(confetti).mock.lastCall?.[0]).not.toHaveProperty('colors');
  });
});
