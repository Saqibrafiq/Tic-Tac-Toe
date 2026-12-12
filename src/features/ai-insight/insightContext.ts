import { createContext } from 'react';

import type { SearchTree, TreeRequest } from '@/domain/ai';

export interface TreeResponse extends SearchTree {
  readonly timeMs: number;
}

/** Builds a search tree. The app supplies the AI worker; this feature does not know. */
export type BuildTree = (request: TreeRequest) => Promise<TreeResponse>;

/** Builds on the main thread (tests, Storybook, or no worker). The search loads on demand. */
export const buildTreeOnMainThread: BuildTree = async (request) => {
  const { buildTreeFor } = await import('@/domain/ai');
  const start = performance.now();
  const tree = buildTreeFor(request);
  return { ...tree, timeMs: performance.now() - start };
};

export const InsightContext = createContext<BuildTree>(buildTreeOnMainThread);
