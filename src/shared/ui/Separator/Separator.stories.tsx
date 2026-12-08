import preview from '../../../../.storybook/preview';
import { Separator } from './Separator';

const meta = preview.meta({
  title: 'Design System/Separator',
  component: Separator,
});

export const Horizontal = meta.story({
  render: () => (
    <div className="w-64 text-sm">
      <p>Game</p>
      <Separator className="my-3" />
      <p>Settings</p>
    </div>
  ),
});

export const Vertical = meta.story({
  render: () => (
    <div className="flex h-6 items-center gap-3 text-sm">
      <span>Wins</span>
      <Separator orientation="vertical" />
      <span>Draws</span>
    </div>
  ),
});
