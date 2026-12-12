import { expect, fn } from 'storybook/test';

import { buildTreeFor } from '@/domain/ai';

import preview from '../../../../../.storybook/preview';
import { SearchTreeView } from './SearchTreeView';

const meta = preview.meta({
  title: 'AI Insight/SearchTreeView',
  component: SearchTreeView,
  parameters: { layout: 'padded' },
  args: {
    root: buildTreeFor({ moves: [0, 4, 1], firstPlayer: 'X', depthLimit: 2 }).root,
    onExpand: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[48rem] max-w-full">
        <Story />
      </div>
    ),
  ],
});

export const MustBlock = meta.story({
  play: async ({ canvas, userEvent }) => {
    const root = canvas.getByRole('treeitem', { name: /^Current position/ });
    root.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getAllByRole('treeitem')[1]).toHaveFocus();
    await expect(canvas.getByTestId('node-details')).toBeVisible();
  },
});

export const OpeningPosition = meta.story({
  args: { root: buildTreeFor({ moves: [], firstPlayer: 'X', depthLimit: 2 }).root },
});
