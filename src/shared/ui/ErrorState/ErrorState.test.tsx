import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('shows a heading, description and actions', () => {
    render(
      <ErrorState title="Something went wrong" description="Please try again.">
        <button type="button">Try again</button>
      </ErrorState>,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Please try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('shows details collapsed only when both details and their label are given', () => {
    const { rerender } = render(
      <ErrorState
        title="Oops"
        description="Broken."
        details="TypeError: x"
        detailsLabel="Error details"
      />,
    );
    expect(screen.getByText('Error details')).toBeInTheDocument();
    expect(screen.getByText('TypeError: x')).not.toBeVisible();

    rerender(
      <ErrorState kind="not-found" title="Not found" description="Nothing here." details="x" />,
    );
    expect(screen.queryByText('x')).not.toBeInTheDocument();
  });
});
