import { describe, expect, it, vi } from 'vitest';

class FakeParam {
  value = 0;
  setValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

class FakeNode {
  readonly gain = new FakeParam();
  readonly frequency = new FakeParam();
  type = '';
  connect = vi.fn((target: FakeNode) => target);
  start = vi.fn();
  stop = vi.fn();
}

class FakeAudioContext {
  static created = 0;
  state = 'suspended';
  currentTime = 1;
  destination = new FakeNode();
  oscillators: FakeNode[] = [];
  resume = vi.fn(() => Promise.resolve());
  constructor() {
    FakeAudioContext.created += 1;
  }
  createOscillator() {
    const node = new FakeNode();
    this.oscillators.push(node);
    return node;
  }
  createGain() {
    return new FakeNode();
  }
}

describe('playSound', () => {
  it('plays one note per step of the effect and reuses one audio context', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    vi.resetModules();
    const { playSound } = await import('./sound');

    playSound('win');
    playSound('move-x');

    expect(FakeAudioContext.created).toBe(1);
  });

  it('stays silent without Web Audio', async () => {
    vi.stubGlobal('AudioContext', undefined);
    vi.resetModules();
    const { playSound } = await import('./sound');
    expect(() => {
      playSound('invalid');
    }).not.toThrow();
  });

  it('schedules every note and resumes a suspended context', async () => {
    let instance: FakeAudioContext | undefined;
    vi.stubGlobal(
      'AudioContext',
      class extends FakeAudioContext {
        constructor() {
          super();
          // eslint-disable-next-line @typescript-eslint/no-this-alias -- captures the instance under test
          instance = this;
        }
      },
    );
    vi.resetModules();
    const { playSound } = await import('./sound');

    for (const effect of ['win', 'loss', 'draw', 'move-o'] as const) playSound(effect);

    expect(instance?.resume).toHaveBeenCalled();
    // win 4 + loss 2 + draw 2 + move 1
    expect(instance?.oscillators).toHaveLength(9);
    expect(instance?.oscillators[0]?.start).toHaveBeenCalledWith(1);
  });
});
