import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Badge } from './Badge';

describe('Badge', () => {
  it.each([
    ['neutral', 'bg-surface-muted'],
    ['outline', 'border-border-strong'],
    ['x', 'text-player-x'],
    ['o', 'text-player-o'],
    ['success', 'text-success'],
    ['danger', 'text-danger'],
  ] as const)('%s variant uses its token', (variant, className) => {
    render(<Badge variant={variant}>{variant}</Badge>);

    expect(screen.getByText(variant)).toHaveClass(className);
  });

  it('defaults to neutral', () => {
    render(<Badge>Draw</Badge>);

    expect(screen.getByText('Draw')).toHaveClass('bg-surface-muted');
  });
});
