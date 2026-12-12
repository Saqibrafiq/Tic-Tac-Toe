import { wrap } from 'comlink';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createAiWorkerClient } from './aiClient';

vi.mock('comlink', () => ({
  wrap: vi.fn(() => ({
    chooseMove: vi.fn(() => Promise.resolve({ move: 4 })),
    buildTree: vi.fn(() => Promise.resolve({ timeMs: 1 })),
  })),
}));

class FakeWorker {
  static instances: FakeWorker[] = [];
  terminate = vi.fn();
  readonly url: URL;
  readonly options: WorkerOptions;
  constructor(url: URL, options: WorkerOptions) {
    this.url = url;
    this.options = options;
    FakeWorker.instances.push(this);
  }
}

const REQUEST = { moves: [], firstPlayer: 'X', difficulty: 'easy', seed: 1 } as const;

describe('createAiWorkerClient', () => {
  beforeEach(() => {
    FakeWorker.instances = [];
    vi.stubGlobal('Worker', FakeWorker);
  });

  it('starts a module worker on the first request and reuses it', async () => {
    const client = createAiWorkerClient();
    expect(FakeWorker.instances).toHaveLength(0);

    await expect(client.chooseMove(REQUEST)).resolves.toEqual({ move: 4 });
    await expect(client.buildTree({ moves: [], firstPlayer: 'X', depthLimit: 1 })).resolves.toEqual(
      { timeMs: 1 },
    );

    expect(FakeWorker.instances).toHaveLength(1);
    const [worker] = FakeWorker.instances;
    expect(worker?.options).toEqual({ type: 'module', name: 'ai' });
    expect(String(worker?.url)).toMatch(/ai\.worker\.ts/);
    expect(wrap).toHaveBeenCalledWith(worker);
  });

  it('stops the worker and starts a fresh one when needed again', async () => {
    const client = createAiWorkerClient();
    client.terminate(); // nothing running yet
    await client.chooseMove(REQUEST);
    client.terminate();
    expect(FakeWorker.instances[0]?.terminate).toHaveBeenCalledOnce();

    await client.chooseMove(REQUEST);
    expect(FakeWorker.instances).toHaveLength(2);
  });
});

describe('when workers are unavailable', () => {
  it('rejects instead of throwing', async () => {
    vi.stubGlobal('Worker', undefined);
    const client = createAiWorkerClient();
    await expect(client.chooseMove(REQUEST)).rejects.toThrow();
  });
});
