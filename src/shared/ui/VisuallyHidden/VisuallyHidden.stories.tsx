import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { VisuallyHidden } from './VisuallyHidden';

const meta = preview.meta({
  title: 'Design System/VisuallyHidden',
  component: VisuallyHidden,
});

export const InsideAButton = meta.story({
  render: () => (
    <button type="button" className="rounded-lg border border-border-strong p-2">
      <span aria-hidden="true">↻</span>
      <VisuallyHidden>Restart game</VisuallyHidden>
    </button>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Restart game' })).toBeVisible();
  },
});
