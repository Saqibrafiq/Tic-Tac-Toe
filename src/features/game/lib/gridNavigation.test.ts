import { describe, expect, it } from 'vitest';

import { nextCell } from './gridNavigation';

describe('nextCell', () => {
  it.each([
    [4, 'ArrowRight', 5],
    [4, 'ArrowLeft', 3],
    [4, 'ArrowDown', 7],
    [4, 'ArrowUp', 1],
    [4, 'Home', 3],
    [4, 'End', 5],
  ] as const)('moves from %i with %s to %i', (from, key, to) => {
    expect(nextCell(from, key, false)).toBe(to);
  });

  it.each([
    [2, 'ArrowRight'],
    [0, 'ArrowLeft'],
    [8, 'ArrowDown'],
    [1, 'ArrowUp'],
  ] as const)('stops at the edge from %i with %s', (from, key) => {
    expect(nextCell(from, key, false)).toBe(from);
  });

  it('jumps to the first and last cell with Ctrl+Home and Ctrl+End', () => {
    expect(nextCell(4, 'Home', true)).toBe(0);
    expect(nextCell(4, 'End', true)).toBe(8);
  });

  it('ignores other keys', () => {
    expect(nextCell(4, 'Enter', false)).toBeNull();
  });
});
