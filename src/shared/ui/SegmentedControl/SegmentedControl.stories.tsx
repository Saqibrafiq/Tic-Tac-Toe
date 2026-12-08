import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { SegmentedControl } from './SegmentedControl';

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'unbeatable', label: 'Unbeatable' },
] as const;

type Difficulty = (typeof DIFFICULTIES)[number]['value'];

function DifficultyPicker() {
  const [value, setValue] = useState<Difficulty>('medium');
  return (
    <SegmentedControl
      label="Difficulty"
      options={DIFFICULTIES}
      value={value}
      onValueChange={setValue}
    />
  );
}

const meta = preview.meta({
  title: 'Design System/SegmentedControl',
  component: SegmentedControl,
  // Documents the props table; the story renders a stateful wrapper so selection works.
  args: { label: 'Difficulty', options: DIFFICULTIES, value: 'medium', onValueChange: fn() },
  render: () => <DifficultyPicker />,
});

export const Difficulty = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Unbeatable' }));
    await expect(canvas.getByRole('radio', { name: 'Unbeatable' })).toBeChecked();
    // Radix selects on the focus that follows an arrow key *while the key is down*; a real
    // keypress lasts longer than its focus timer, so hold the key until the selection moves.
    await userEvent.keyboard('{ArrowLeft>}');
    await waitFor(() => expect(canvas.getByRole('radio', { name: 'Medium' })).toBeChecked());
    await userEvent.keyboard('{/ArrowLeft}');
  },
});
