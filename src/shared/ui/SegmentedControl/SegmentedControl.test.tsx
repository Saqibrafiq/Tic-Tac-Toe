import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from './SegmentedControl';

const OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'unbeatable', label: 'Unbeatable' },
] as const;

type Difficulty = (typeof OPTIONS)[number]['value'];

describe('SegmentedControl', () => {
  it('is a labelled radio group with the current value checked', () => {
    render(
      <SegmentedControl<Difficulty>
        label="Difficulty"
        options={OPTIONS}
        value="medium"
        onValueChange={vi.fn()}
      />,
    );

    expect(screen.getByRole('radiogroup', { name: 'Difficulty' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Medium' })).toBeChecked();
  });

  // Arrow-key navigation relies on real focus management; it is covered by the story test in
  // Chromium (SegmentedControl.stories.tsx), not in jsdom.
  it('reports a typed value on click', async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl<Difficulty>
        label="Difficulty"
        options={OPTIONS}
        value="easy"
        onValueChange={onValueChange}
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'Unbeatable' }));
    expect(onValueChange).toHaveBeenLastCalledWith('unbeatable');
  });

  it('can be disabled', () => {
    render(
      <SegmentedControl<Difficulty>
        label="Difficulty"
        options={OPTIONS}
        value="easy"
        onValueChange={vi.fn()}
        disabled
      />,
    );

    expect(screen.getByRole('radio', { name: 'Easy' })).toBeDisabled();
  });
});
