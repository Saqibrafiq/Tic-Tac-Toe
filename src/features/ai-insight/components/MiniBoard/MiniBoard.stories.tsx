import { buildTreeFor } from '@/domain/ai';

import preview from '../../../../../.storybook/preview';
import { MiniBoard } from './MiniBoard';

const meta = preview.meta({
  title: 'AI Insight/MiniBoard',
  component: MiniBoard,
  args: {
    board: buildTreeFor({ moves: [0, 4, 1], firstPlayer: 'X', depthLimit: 0 }).root.board,
    highlight: 1,
  },
});

export const MidGame = meta.story();
