import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('is an aria-hidden shimmering block that accepts sizing classes', () => {
    const { container } = render(<Skeleton className="h-4 w-32" />);

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstChild).toHaveClass('animate-shimmer', 'h-4', 'w-32');
  });
});
