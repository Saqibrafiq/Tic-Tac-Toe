// Public API of the AI. Pure: no React, DOM or worker code; the worker wraps it.
export { createSearchCache, WIN_SCORE } from './search';
export { type AiRequest, decideMove, DIFFICULTIES } from './strategy';
export {
  buildTreeFor,
  type SearchTree,
  type SearchTreeNode,
  type SearchTreeStats,
  type TreeRequest,
} from './tree';
export type { AiDecision, Difficulty, SearchStats } from './types';
