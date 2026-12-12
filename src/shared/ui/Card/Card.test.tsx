import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';

describe('Card', () => {
  it('composes a titled section', () => {
    render(
      <Card variant="glass" data-testid="card">
        <CardHeader>
          <CardTitle>Score</CardTitle>
          <CardDescription>This session</CardDescription>
        </CardHeader>
        <CardContent>3 – 1</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Score' })).toBeInTheDocument();
    expect(screen.getByText('This session')).toHaveClass('text-muted');
    expect(screen.getByTestId('card')).toHaveClass('backdrop-blur-xl');
  });

  it('is solid by default', () => {
    render(<Card data-testid="card" />);

    expect(screen.getByTestId('card')).toHaveClass('bg-surface');
  });
});

describe('CardTitle level', () => {
  it('renders the requested heading level', () => {
    render(<CardTitle level={2}>Section</CardTitle>);
    expect(screen.getByRole('heading', { level: 2, name: 'Section' })).toBeInTheDocument();
  });
});
