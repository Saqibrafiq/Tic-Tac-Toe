import preview from '../../../../../.storybook/preview';
import { Mark } from './Mark';

const meta = preview.meta({
  title: 'Game/Mark',
  component: Mark,
  args: { player: 'X', className: 'size-24' },
  argTypes: { player: { control: 'inline-radio', options: ['X', 'O'] } },
});

export const X = meta.story();
export const O = meta.story({ args: { player: 'O' } });
export const Static = meta.story({ args: { animate: false } });
