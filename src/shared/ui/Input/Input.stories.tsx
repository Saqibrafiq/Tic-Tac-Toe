import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Input } from './Input';

const meta = preview.meta({
  title: 'Design System/Input',
  component: Input,
  args: { 'aria-label': 'Name', placeholder: 'Name (optional)' },
});

export const Default = meta.story();

export const WithLabel = meta.story({
  render: (args) => (
    <div className="flex w-64 flex-col gap-1.5">
      <label htmlFor="player-name" className="text-xs font-medium text-muted">
        Player X
      </label>
      <Input {...args} aria-label={undefined} id="player-name" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Player X' });
    await userEvent.type(input, 'Ada');
    await expect(input).toHaveValue('Ada');
  },
});

export const Disabled = meta.story({ args: { disabled: true, defaultValue: 'Ada' } });

export const Invalid = meta.story({ args: { 'aria-invalid': true, defaultValue: 'Ada' } });
