import { describe, expect, it } from 'vitest';

import { buildTreeFor, type SearchTreeNode } from '@/domain/ai';

import { layoutTree, LEVEL_GAP_Y } from './layout';
import { describeOutcome } from './outcome';
import { initiallyCollapsed, isExpandable, replaceNode } from './treeOps';
import {
  centerOn,
  clampZoom,
  fitTransform,
  isOnScreen,
  MAX_ZOOM,
  MIN_ZOOM,
  zoomAt,
} from './viewport';

const tree = buildTreeFor({ moves: [0, 4, 1], firstPlayer: 'X', depthLimit: 2 });
const root = tree.root;

function find(
  node: SearchTreeNode,
  test: (node: SearchTreeNode) => boolean,
): SearchTreeNode | null {
  if (test(node)) return node;
  for (const child of node.children) {
    const found = find(child, test);
    if (found) return found;
  }
  return null;
}

describe('describeOutcome', () => {
  it('reads wins, losses and draws with the moves left', () => {
    // X X . / O O . / . . .  X to move: X wins now.
    const win = buildTreeFor({ moves: [0, 3, 1, 4], firstPlayer: 'X', depthLimit: 1 }).root;
    expect(describeOutcome(win)).toEqual({ outcome: 'win', moves: 1, bound: 'exact' });
    const loss = buildTreeFor({
      moves: [0, 3, 1, 4],
      firstPlayer: 'X',
      depthLimit: 1,
      perspective: 'O',
    }).root;
    expect(describeOutcome(loss)).toMatchObject({ outcome: 'loss', moves: 1 });
    expect(describeOutcome(root)).toEqual({ outcome: 'draw', moves: 0, bound: 'exact' });
  });

  it('marks pruned branches', () => {
    const pruned = find(root, (node) => node.kind === 'pruned');
    expect(pruned && describeOutcome(pruned)).toEqual({ outcome: 'pruned', moves: 0, bound: null });
  });
});

describe('replaceNode and isExpandable', () => {
  it('replaces one node and shares unchanged branches', () => {
    const target = root.children[1];
    if (!target) throw new Error('expected children');
    const replacement = { ...target, truncated: false, children: [] };
    const next = replaceNode(root, target.id, replacement);
    expect(next.children[1]).toBe(replacement);
    expect(next.children[0]).toBe(root.children[0]);
    expect(replaceNode(root, '9.9', replacement)).toBe(root);
    expect(replaceNode(root, '', replacement)).toBe(replacement);
  });

  it('knows which nodes can be opened', () => {
    expect(isExpandable(root)).toBe(true);
    const leaf = find(root, (node) => node.kind === 'pruned');
    expect(leaf && isExpandable(leaf)).toBe(false);
    const truncated = find(root, (node) => node.truncated);
    expect(truncated && isExpandable(truncated)).toBe(true);
  });
});

describe('layoutTree', () => {
  it('lays out visible nodes in depth-first order with ARIA positions', () => {
    const layout = layoutTree(root, new Set());
    expect(layout.nodes[0]).toMatchObject({
      level: 1,
      posInSet: 1,
      setSize: 1,
      parentId: null,
      x: 0,
      y: 0,
      expanded: true,
    });
    const second = layout.nodes[1];
    expect(second).toMatchObject({ level: 2, posInSet: 1, parentId: '', y: LEVEL_GAP_Y });
    expect(second?.data.id).toBe(root.children[0]?.id);
    expect(layout.links).toHaveLength(layout.nodes.length - 1);
    expect(layout.links.some((link) => link.principal)).toBe(true);
    expect(layout.links.some((link) => link.pruned)).toBe(true);
    expect(layout.bounds.maxY).toBe(2 * LEVEL_GAP_Y);
    expect(layout.bounds.maxX).toBeGreaterThan(layout.bounds.minX);
  });

  it('hides the children of collapsed nodes', () => {
    const layout = layoutTree(root, new Set(['']));
    expect(layout.nodes).toHaveLength(1);
    expect(layout.nodes[0]?.expanded).toBe(false);
  });
});

describe('viewport', () => {
  const identity = { x: 0, y: 0, k: 1 };

  it('clamps zoom', () => {
    expect(clampZoom(100)).toBe(MAX_ZOOM);
    expect(clampZoom(0)).toBe(MIN_ZOOM);
  });

  it('zooms around a fixed screen point', () => {
    const zoomed = zoomAt(identity, 2, 100, 50);
    expect(zoomed).toEqual({ k: 2, x: -100, y: -50 });
    // The point under the cursor stays put: tree (100, 50) is still at screen (100, 50).
    expect(100 * zoomed.k + zoomed.x).toBe(100);
  });

  it('fits the tree, never zooming in past 1', () => {
    const small = fitTransform({ minX: -10, maxX: 10, maxY: 10 }, 600, 400);
    expect(small.k).toBe(1);
    expect(small.x).toBe(300);
    const wide = fitTransform({ minX: -2000, maxX: 2000, maxY: 100 }, 600, 400);
    expect(wide.k).toBeLessThan(1);
    expect(fitTransform({ minX: 0, maxX: 0, maxY: 0 }, 600, 400).k).toBe(1);
  });

  it('tells whether a point is on screen and centres on one', () => {
    expect(isOnScreen({ x: 10, y: 10 }, identity, 100, 100, 0)).toBe(true);
    expect(isOnScreen({ x: 500, y: 10 }, identity, 100, 100, 0)).toBe(false);
    expect(isOnScreen({ x: 10, y: -50 }, identity, 100, 100, 0)).toBe(false);
    expect(isOnScreen({ x: -20, y: 10 }, identity, 100, 100, 30)).toBe(true);
    expect(centerOn({ x: 10, y: 20 }, identity, 100, 100)).toEqual({ k: 1, x: 40, y: 30 });
  });
});

describe('initiallyCollapsed', () => {
  it('keeps the best line open and closes the other opened branches', () => {
    const collapsed = initiallyCollapsed(root);
    const principalChild = root.children.find((child) => child.principal);
    expect(principalChild && collapsed.has(principalChild.id)).toBe(false);
    const others = root.children.filter((child) => !child.principal && child.children.length > 0);
    expect(others.length).toBeGreaterThan(0);
    expect(others.every((child) => collapsed.has(child.id))).toBe(true);
    expect(collapsed.has(root.id)).toBe(false);
  });
});
