import preview from '../../../../.storybook/preview';
import { Badge } from './Badge';

const meta = preview.meta({
  title: 'Design System/Badge',
  component: Badge,
  args: { children: 'Your turn' },
});

export const Neutral = meta.story();

export const AllVariants = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Draw</Badge>
      <Badge variant="outline">Easy</Badge>
      <Badge variant="x">X to move</Badge>
      <Badge variant="o">O to move</Badge>
      <Badge variant="success">You won</Badge>
      <Badge variant="danger">You lost</Badge>
    </div>
  ),
});
