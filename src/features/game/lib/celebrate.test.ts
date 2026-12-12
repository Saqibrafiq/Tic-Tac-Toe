import { create, type Options } from 'canvas-confetti';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { celebrate as celebrateFn } from './celebrate';

const fire = vi.fn<(options?: Options) => Promise<undefined>>(() => Promise.resolve(undefined));

vi.mock('canvas-confetti', () => ({ create: vi.fn(() => fire) }));

describe('celebrate', () => {
  let celebrate: typeof celebrateFn;

  beforeEach(async () => {
    vi.resetModules();
    document.getElementById('celebration')?.remove();
    ({ celebrate } = await import('./celebrate'));
    document.documentElement.style.setProperty('--player-x', '#0e7490');
  });

  it('fires confetti in the winner’s colour', async () => {
    await celebrate('X');
    expect(fire).toHaveBeenCalledWith(expect.objectContaining({ colors: ['#0e7490'] }));
  });

  it('falls back to the default colours when the token is missing', async () => {
    await celebrate('O');
    expect(fire.mock.lastCall?.[0]).not.toHaveProperty('colors');
  });

  it('draws on one hidden, full-screen canvas', async () => {
    await celebrate('X');
    await celebrate('X');
    const canvases = document.querySelectorAll('canvas#celebration');
    expect(canvases).toHaveLength(1);
    expect(canvases[0]).toHaveAttribute('aria-hidden', 'true');
    expect(vi.mocked(create)).toHaveBeenCalledWith(canvases[0], { resize: true });
  });
});
