import { Redo2, RotateCcw, Settings, Undo2 } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { IconButton } from './IconButton';

const meta = preview.meta({
  title: 'Design System/IconButton',
  component: IconButton,
  args: { label: 'Undo', icon: <Undo2 />, onClick: fn() },
});

export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Toolbar = meta.story({
  render: () => (
    <div className="flex gap-1">
      <IconButton label="Undo" icon={<Undo2 />} />
      <IconButton label="Redo" icon={<Redo2 />} disabled />
      <IconButton label="Restart" icon={<RotateCcw />} variant="outline" />
      <IconButton label="Settings" icon={<Settings />} variant="secondary" size="sm" />
    </div>
  ),
});
