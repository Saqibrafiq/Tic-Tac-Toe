import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Separator } from './Separator';

describe('Separator', () => {
  it('is decorative (hidden from the accessibility tree) by default', () => {
    const { container } = render(<Separator />);

    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('is a real separator when not decorative', () => {
    render(<Separator decorative={false} orientation="vertical" />);

    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  });
});
