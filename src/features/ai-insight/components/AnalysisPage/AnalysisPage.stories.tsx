import { fn } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { AnalysisPage } from './AnalysisPage';

const meta = preview.meta({
  title: 'AI Insight/AnalysisPage',
  component: AnalysisPage,
  parameters: { layout: 'padded' },
  args: { onPositionChange: fn() },
});

export const MidGame = meta.story({
  args: { position: { moves: [4, 0, 2], firstPlayer: 'X' } },
});

export const Won = meta.story({
  args: { position: { moves: [0, 3, 1, 4, 2], firstPlayer: 'X' } },
});
