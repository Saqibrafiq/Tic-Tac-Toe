import { describe, expect, it } from 'vitest';

import { createGame, replay } from '../game/game';
import { findBestMove } from './search';
import { buildSearchTree, buildTreeFor, type SearchTreeNode } from './tree';

function walk(node: SearchTreeNode, visit: (node: SearchTreeNode) => void) {
  visit(node);
  for (const child of node.children) walk(child, visit);
}

function principalLine(node: SearchTreeNode): (number | null)[] {
  const next = node.children.find((child) => child.principal);
  return next ? [next.move, ...principalLine(next)] : [];
}

describe('buildSearchTree', () => {
  it('values the root like the search and puts the best move first on the principal line', () => {
    const game = replay([0, 4, 1], 'X'); // O must block at 2
    const tree = buildSearchTree(game.board, 'O', { depthLimit: 9 });
    expect(tree.root.score).toBe(findBestMove(game.board, 'O').score);
    expect(tree.root.bound).toBe('exact');
    expect(tree.root.principal).toBe(true);
    expect(principalLine(tree.root)[0]).toBe(2);
  });

  it('follows the principal line to the end of the game when nothing is truncated', () => {
    const game = replay([0, 4, 1], 'X');
    const tree = buildSearchTree(game.board, 'O', { depthLimit: 9 });
    let node = tree.root;
    while (node.children.some((child) => child.principal)) {
      const next = node.children.find((child) => child.principal);
      if (!next) break;
      expect(next.score).toBe(tree.root.score);
      node = next;
    }
    expect(node.kind).toBe('terminal');
  });

  it('records pruned branches and counts them', () => {
    const tree = buildSearchTree(createGame('X').board, 'X', { depthLimit: 2 });
    const pruned: SearchTreeNode[] = [];
    walk(tree.root, (node) => {
      if (node.kind === 'pruned') pruned.push(node);
    });
    expect(pruned.length).toBeGreaterThan(0);
    expect(pruned.every((node) => node.score === null && node.children.length === 0)).toBe(true);
    expect(tree.stats.cutoffs).toBeGreaterThan(0);
    expect(tree.stats.pruned).toBeGreaterThanOrEqual(pruned.length);
  });

  it('includes nodes only down to the depth limit but searches to the end', () => {
    const tree = buildSearchTree(createGame('X').board, 'X', { depthLimit: 1 });
    expect(tree.root.score).toBe(0);
    let maxDepth = 0;
    let recorded = 0;
    walk(tree.root, (node) => {
      maxDepth = Math.max(maxDepth, node.depth);
      recorded += 1;
    });
    expect(maxDepth).toBe(1);
    expect(recorded).toBe(tree.stats.recorded);
    expect(tree.stats.depth).toBe(9);
    expect(tree.stats.nodes).toBeGreaterThan(recorded);
    expect(tree.root.children.filter((child) => child.kind === 'searched')).not.toHaveLength(0);
    expect(tree.root.children.every((child) => child.kind !== 'searched' || child.truncated)).toBe(
      true,
    );
  });

  it('scores from the perspective player and flips bounds for the opponent', () => {
    // X X . / O O . / . . . with X to move: X wins, so from O's side the score is negative.
    const game = replay([0, 3, 1, 4], 'X');
    const tree = buildSearchTree(game.board, 'X', { depthLimit: 1, perspective: 'O' });
    const fromX = buildSearchTree(game.board, 'X', { depthLimit: 1 });
    expect(fromX.root.score).toBeGreaterThan(0);
    expect(tree.root.score).toBe(-(fromX.root.score ?? Number.NaN));
    const bounds = new Set<string | null>();
    walk(tree.root, (node) => bounds.add(node.bound));
    expect(bounds.has('lower') || bounds.has('upper')).toBe(true);
  });

  it('marks finished positions as terminal', () => {
    // X wins at 2 now.
    const game = replay([0, 3, 1, 4], 'X');
    const tree = buildSearchTree(game.board, 'X', { depthLimit: 1 });
    const win = tree.root.children.find((child) => child.move === 2);
    expect(win?.kind).toBe('terminal');
    expect(win?.score).toBeGreaterThan(0);
    expect(win?.mover).toBe('X');
  });

  it('re-searches a truncated node exactly as the full tree did', () => {
    const board = createGame('X').board;
    const shallow = buildSearchTree(board, 'X', { depthLimit: 1 });
    const deep = buildSearchTree(board, 'X', { depthLimit: 2 });
    const target = shallow.root.children.find((child) => child.truncated && child.principal);
    if (!target) throw new Error('expected a truncated node on the best line');
    if (target.move === null) throw new Error('expected a move');

    const loaded = buildSearchTree(target.board, 'O', {
      depthLimit: 1,
      perspective: 'X',
      alpha: target.alpha,
      beta: target.beta,
      path: [target.move],
      principal: target.principal,
    });
    const expected = deep.root.children.find((child) => child.id === target.id);
    expect(loaded.root).toEqual(expected);
    expect(loaded.root.depth).toBe(1);
    expect(loaded.root.move).toBe(target.move);
  });

  it('can leave the principal line unmarked for a loaded side branch', () => {
    const tree = buildSearchTree(createGame('X').board, 'X', { depthLimit: 1, principal: false });
    let marked = 0;
    walk(tree.root, (node) => {
      if (node.principal) marked += 1;
    });
    expect(marked).toBe(0);
  });

  it('gives every node a unique id made of its moves', () => {
    const tree = buildSearchTree(createGame('X').board, 'X', { depthLimit: 2 });
    const ids = new Set<string>();
    walk(tree.root, (node) => {
      expect(ids.has(node.id)).toBe(false);
      ids.add(node.id);
    });
    expect(tree.root.id).toBe('');
    expect(tree.root.children[0]?.id).toBe('4');
  });
});

describe('buildTreeFor', () => {
  it('builds the tree for the position after the given moves', () => {
    const tree = buildTreeFor({ moves: [0, 4, 1], firstPlayer: 'X', depthLimit: 1 });
    expect(tree.root.board[0]).toBe('X');
    expect(tree.root.children.find((child) => child.principal)?.move).toBe(2);
  });

  it('refuses a finished game', () => {
    expect(() => buildTreeFor({ moves: [0, 3, 1, 4, 2], firstPlayer: 'X', depthLimit: 1 })).toThrow(
      RangeError,
    );
  });
});
