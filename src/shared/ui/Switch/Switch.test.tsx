import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Switch } from './Switch';

describe('Switch', () => {
  it('is a labelled switch that toggles with click and Space', async () => {
    const onCheckedChange = vi.fn();
    render(
      <>
        <label htmlFor="sound">Sound</label>
        <Switch id="sound" onCheckedChange={onCheckedChange} />
      </>,
    );
    const toggle = screen.getByRole('switch', { name: 'Sound' });

    await userEvent.click(toggle);
    expect(toggle).toBeChecked();

    await userEvent.keyboard(' ');
    expect(toggle).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenNthCalledWith(1, true);
    expect(onCheckedChange).toHaveBeenNthCalledWith(2, false);
  });

  it('has a 44px hit area', () => {
    render(<Switch aria-label="Reduced motion" />);

    expect(screen.getByRole('switch')).toHaveClass('h-touch');
  });
});
