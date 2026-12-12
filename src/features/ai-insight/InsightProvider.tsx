import type { ReactNode } from 'react';

import { type BuildTree, InsightContext } from './insightContext';

/** Supplies how search trees are built (in the app: the AI Web Worker). */
export function InsightProvider({
  buildTree,
  children,
}: {
  buildTree: BuildTree;
  children: ReactNode;
}) {
  return <InsightContext value={buildTree}>{children}</InsightContext>;
}
