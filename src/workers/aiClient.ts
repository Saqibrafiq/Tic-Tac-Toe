import { type Remote, wrap } from 'comlink';

import type { AiRequest } from '@/domain/ai';

import type { AiService } from './aiService';

/**
 * A promise-based client for the AI worker (via Comlink). The worker starts on the first request,
 * so pages and tests that never play the computer never create one.
 */
export function createAiWorkerClient() {
  let worker: Worker | null = null;
  let remote: Remote<AiService> | null = null;

  function connect() {
    if (!remote) {
      worker = new Worker(new URL('./ai.worker.ts', import.meta.url), {
        type: 'module',
        name: 'ai',
      });
      remote = wrap<AiService>(worker);
    }
    return remote;
  }

  return {
    chooseMove: (request: AiRequest) => connect().chooseMove(request),
    /** Stops the worker; the next request starts a new one. */
    terminate: () => {
      worker?.terminate();
      worker = null;
      remote = null;
    },
  };
}
