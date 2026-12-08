import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Spinner } from './Spinner';

const meta = preview.meta({
  title: 'Design System/Spinner',
  component: Spinner,
  args: { label: 'Loading' },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Loading' })).toBeVisible();
  },
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-4 text-player-x">
      <Spinner label="Small" size="sm" />
      <Spinner label="Medium" size="md" />
      <Spinner label="Large" size="lg" />
    </div>
  ),
});
