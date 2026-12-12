import { fn } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { StatsPage } from './StatsPage';

const meta = preview.meta({
  title: 'Stats/StatsPage',
  component: StatsPage,
  parameters: { layout: 'padded' },
  args: { onReset: fn(), localResults: [], aiGames: [] },
});

export const Empty = meta.story({
  args: { emptyAction: <a href="#play">Play a game</a> },
});

export const WithGames = meta.story({
  args: {
    aiGames: [
      { outcome: 'win', difficulty: 'easy' },
      { outcome: 'win', difficulty: 'easy' },
      { outcome: 'draw', difficulty: 'medium' },
      { outcome: 'loss', difficulty: 'unbeatable' },
      { outcome: 'draw', difficulty: 'unbeatable' },
      { outcome: 'draw', difficulty: 'unbeatable' },
    ],
    localResults: ['X', 'O', 'draw', 'X'],
  },
});
