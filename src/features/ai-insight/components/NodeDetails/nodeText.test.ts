import i18next from 'i18next';
import { describe, expect, it } from 'vitest';

import { buildTreeFor, type SearchTreeNode } from '@/domain/ai';

import { moveText, nodeLabel, outcomeText, shortText } from './nodeText';

const t = i18next.t.bind(i18next);

function node(overrides: Partial<SearchTreeNode>): SearchTreeNode {
  const root = buildTreeFor({ moves: [0, 3, 1, 4], firstPlayer: 'X', depthLimit: 1 }).root;
  return { ...root, ...overrides };
}

describe('node text', () => {
  it('names the move or the root', () => {
    expect(moveText(t, node({}))).toBe('Current position');
    expect(moveText(t, node({ move: 2, mover: 'X' }))).toBe('X plays top right');
  });

  it('describes exact scores and bounds', () => {
    expect(outcomeText(t, node({}))).toBe('win in 1 move');
    expect(outcomeText(t, node({ score: 13, bound: 'lower' }))).toBe('at least win in 2 moves');
    expect(outcomeText(t, node({ score: -13, bound: 'upper' }))).toBe('at most loss in 2 moves');
    expect(outcomeText(t, node({ score: 0, bound: 'exact' }))).toBe('draw');
    expect(outcomeText(t, node({ score: null, bound: null }))).toBe('pruned, not searched');
  });

  it('has short labels for every outcome', () => {
    expect(shortText(t, node({}))).toBe('W1');
    expect(shortText(t, node({ score: -13 }))).toBe('L2');
    expect(shortText(t, node({ score: 0 }))).toBe('D');
    expect(shortText(t, node({ score: null }))).toBe('–');
  });

  it('builds the full accessible name', () => {
    expect(nodeLabel(t, node({ move: 2, mover: 'X', principal: true, truncated: true }))).toBe(
      'X plays top right, win in 1 move, best line, more moves below',
    );
    expect(nodeLabel(t, node({ principal: true, truncated: false }))).toBe(
      'Current position, win in 1 move',
    );
  });
});
