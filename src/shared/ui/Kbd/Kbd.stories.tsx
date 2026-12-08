import preview from '../../../../.storybook/preview';
import { Kbd } from './Kbd';

const meta = preview.meta({
  title: 'Design System/Kbd',
  component: Kbd,
  args: { children: 'R' },
});

export const Single = meta.story();

export const Shortcut = meta.story({
  render: () => (
    <p className="flex items-center gap-1 text-sm text-muted">
      Undo <Kbd>Ctrl</Kbd>+<Kbd>Z</Kbd>
    </p>
  ),
});
