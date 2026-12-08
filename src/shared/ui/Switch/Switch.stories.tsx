import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Switch } from './Switch';

const meta = preview.meta({
  title: 'Design System/Switch',
  component: Switch,
  render: (args) => (
    <div className="flex items-center gap-3">
      <Switch id="sound" {...args} />
      <label htmlFor="sound" className="text-sm">
        Sound effects
      </label>
    </div>
  ),
});

export const Off = meta.story({
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('switch', { name: 'Sound effects' });
    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
  },
});

export const On = meta.story({ args: { defaultChecked: true } });

export const Disabled = meta.story({ args: { disabled: true } });
