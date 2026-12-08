import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ToggleGroup, ToggleGroupItem } from './ToggleGroup';

describe('ToggleGroup', () => {
  it('toggles a single item and reports the value', async () => {
    const onValueChange = vi.fn();
    render(
      <ToggleGroup type="single" aria-label="Mode" onValueChange={onValueChange}>
        <ToggleGroupItem value="local">2 players</ToggleGroupItem>
        <ToggleGroupItem value="ai" size="sm">
          vs AI
        </ToggleGroupItem>
      </ToggleGroup>,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'vs AI' }));

    expect(onValueChange).toHaveBeenCalledWith('ai');
    expect(screen.getByRole('radio', { name: 'vs AI' })).toHaveAttribute('data-state', 'on');
    expect(screen.getByRole('radio', { name: 'vs AI' })).toHaveClass('h-9');
    expect(screen.getByRole('radio', { name: '2 players' })).toHaveClass('h-touch');
  });

  it('supports multiple selection as pressed buttons', async () => {
    render(
      <ToggleGroup type="multiple" aria-label="Overlays">
        <ToggleGroupItem value="coords">Coordinates</ToggleGroupItem>
        <ToggleGroupItem value="hints">Hints</ToggleGroupItem>
      </ToggleGroup>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Hints' }));

    expect(screen.getByRole('button', { name: 'Hints' })).toHaveAttribute('aria-pressed', 'true');
  });
});
