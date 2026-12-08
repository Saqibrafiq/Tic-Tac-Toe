import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Slider } from './Slider';

const meta = preview.meta({
  title: 'Design System/Slider',
  component: Slider,
  args: { label: 'AI thinking delay', defaultValue: [400], min: 0, max: 1000, step: 100 },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider', { name: 'AI thinking delay' });
    thumb.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '500');
  },
});

export const Disabled = meta.story({ args: { disabled: true } });
