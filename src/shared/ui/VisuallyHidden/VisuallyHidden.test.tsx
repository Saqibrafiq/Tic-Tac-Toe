import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('keeps content in the accessibility tree while hiding it visually', () => {
    render(
      <button type="button">
        <VisuallyHidden>Restart game</VisuallyHidden>↻
      </button>,
    );

    expect(screen.getByRole('button', { name: 'Restart game ↻' })).toBeInTheDocument();
    expect(screen.getByText('Restart game')).toHaveStyle({ position: 'absolute' });
  });
});
