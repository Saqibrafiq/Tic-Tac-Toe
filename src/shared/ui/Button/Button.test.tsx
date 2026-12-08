import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
  it('renders a type="button" by default and handles clicks', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Play</Button>);
    const button = screen.getByRole('button', { name: 'Play' });

    await userEvent.click(button);

    expect(button).toHaveAttribute('type', 'button');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('applies variant and size classes and merges className', () => {
    render(
      <Button variant="destructive" size="lg" className="w-full">
        Reset
      </Button>,
    );

    expect(screen.getByRole('button')).toHaveClass('bg-danger', 'h-12', 'w-full');
  });

  it('is busy and disabled while loading, keeping its label as the name', async () => {
    const onClick = vi.fn();
    render(
      <Button loading disabled={false} onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });

    await userEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders its child with button styles when asChild is set', () => {
    render(
      <Button asChild variant="outline">
        <a href="/rules">Rules</a>
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Rules' });
    expect(link).toHaveClass('border-border-strong');
    expect(link).not.toHaveAttribute('type');
  });

  it('forwards refs (React 19 ref-as-prop)', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref</Button>);

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
});
