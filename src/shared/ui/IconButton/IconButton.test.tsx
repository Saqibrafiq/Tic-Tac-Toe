import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Undo2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('uses the label as its accessible name and hides the icon', async () => {
    const onClick = vi.fn();
    render(<IconButton label="Undo" icon={<Undo2 />} onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Undo' });

    await userEvent.click(button);

    expect(onClick).toHaveBeenCalledOnce();
    expect(button.querySelector('svg')?.parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('is a 44px ghost button by default and 36px when small', () => {
    render(
      <>
        <IconButton label="Default" icon={<Undo2 />} />
        <IconButton label="Small" icon={<Undo2 />} size="sm" variant="outline" />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Default' })).toHaveClass('size-touch');
    expect(screen.getByRole('button', { name: 'Small' })).toHaveClass(
      'size-9',
      'border-border-strong',
    );
  });
});
