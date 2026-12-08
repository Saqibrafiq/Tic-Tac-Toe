import preview from '../../../../.storybook/preview';
import { Skeleton } from './Skeleton';

const meta = preview.meta({
  title: 'Design System/Skeleton',
  component: Skeleton,
});

export const StatCard = meta.story({
  render: () => (
    <div aria-busy="true" aria-label="Loading stats" className="grid w-72 gap-3" role="group">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-4 w-40" />
    </div>
  ),
});
