import { hierarchy, tree } from 'd3-hierarchy';

import type { SearchTreeNode } from '@/domain/ai';

/** Horizontal distance between sibling nodes and vertical distance between levels, in px. */
const NODE_GAP_X = 44;
export const LEVEL_GAP_Y = 84;
export const NODE_RADIUS = 16;

export interface LaidOutNode {
  readonly data: SearchTreeNode;
  readonly x: number;
  readonly y: number;
  /** ARIA tree position: 1-based level, position among siblings and number of siblings. */
  readonly level: number;
  readonly posInSet: number;
  readonly setSize: number;
  readonly parentId: string | null;
  /** Children currently shown (false when collapsed or not loaded). */
  readonly expanded: boolean;
}

export interface LaidOutLink {
  readonly id: string;
  readonly source: { readonly x: number; readonly y: number };
  readonly target: { readonly x: number; readonly y: number };
  readonly principal: boolean;
  readonly pruned: boolean;
}

export interface TreeLayout {
  /** Visible nodes in depth-first order, which is also the keyboard order. */
  readonly nodes: readonly LaidOutNode[];
  readonly links: readonly LaidOutLink[];
  readonly bounds: { readonly minX: number; readonly maxX: number; readonly maxY: number };
}

/** Positions the visible part of the tree (collapsed nodes hide their children) with d3. */
export function layoutTree(root: SearchTreeNode, collapsed: ReadonlySet<string>): TreeLayout {
  const shown = hierarchy(root, (node) =>
    collapsed.has(node.id) || node.children.length === 0 ? null : node.children,
  );
  const positioned = tree<SearchTreeNode>().nodeSize([NODE_GAP_X, LEVEL_GAP_Y])(shown);

  const nodes: LaidOutNode[] = [];
  const links: LaidOutLink[] = [];
  let minX = 0;
  let maxX = 0;
  let maxY = 0;

  positioned.eachBefore((point) => {
    const siblings = point.parent?.children ?? [point];
    nodes.push({
      data: point.data,
      x: point.x,
      y: point.y,
      level: point.depth + 1,
      posInSet: siblings.indexOf(point) + 1,
      setSize: siblings.length,
      parentId: point.parent?.data.id ?? null,
      expanded: Boolean(point.children),
    });
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
    if (point.parent) {
      links.push({
        id: point.data.id,
        source: { x: point.parent.x, y: point.parent.y },
        target: { x: point.x, y: point.y },
        principal: point.data.principal,
        pruned: point.data.kind === 'pruned',
      });
    }
  });

  return { nodes, links, bounds: { minX, maxX, maxY } };
}
