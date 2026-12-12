import {
  type AiDecision,
  type AiRequest,
  buildTreeFor,
  createSearchCache,
  decideMove,
  type SearchTree,
  type TreeRequest,
} from '@/domain/ai';

export interface AiResponse extends AiDecision {
  /** Time spent choosing, in milliseconds. */
  readonly timeMs: number;
}

/**
 * What the AI worker exposes. The search cache lives as long as the worker, so later moves in
 * a game (and later games) reuse positions already solved.
 */
export interface TreeResponse extends SearchTree {
  /** Time spent searching, in milliseconds. */
  readonly timeMs: number;
}

export function createAiService(now: () => number = () => performance.now()) {
  const cache = createSearchCache();
  return {
    chooseMove(request: AiRequest): AiResponse {
      const start = now();
      const decision = decideMove(request, cache);
      return { ...decision, timeMs: now() - start };
    },
    /** The search tree for the AI Insight view. Never cached, so it shows the real search. */
    buildTree(request: TreeRequest): TreeResponse {
      const start = now();
      const tree = buildTreeFor(request);
      return { ...tree, timeMs: now() - start };
    },
  };
}

export type AiService = ReturnType<typeof createAiService>;
