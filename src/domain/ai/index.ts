// Public API of the AI. Pure: no React, DOM or worker code; the worker wraps it.
export { createSearchCache } from './search';
export { type AiRequest, decideMove, DIFFICULTIES } from './strategy';
export type { AiDecision, Difficulty, SearchStats } from './types';
