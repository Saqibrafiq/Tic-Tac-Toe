import preview from '../../../../../.storybook/preview';
import { InsightStats } from './InsightStats';

const meta = preview.meta({
  title: 'AI Insight/InsightStats',
  component: InsightStats,
  args: {
    stats: { nodes: 18_402, cutoffs: 3_120, pruned: 9_877, depth: 9, recorded: 61 },
    timeMs: 14,
  },
});

export const Default = meta.story();
