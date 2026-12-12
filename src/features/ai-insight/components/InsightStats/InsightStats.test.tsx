import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { InsightStats } from './InsightStats';

describe('InsightStats', () => {
  it('formats the numbers', () => {
    render(
      <InsightStats
        stats={{ nodes: 12345, cutoffs: 10, pruned: 42, depth: 7, recorded: 50 }}
        timeMs={3.6}
      />,
    );
    const group = screen.getByRole('group', { name: 'Search statistics' });
    expect(group).toHaveTextContent('12,345');
    expect(group).toHaveTextContent('42');
    expect(group).toHaveTextContent('7');
    expect(group).toHaveTextContent('4 ms');
  });
});
