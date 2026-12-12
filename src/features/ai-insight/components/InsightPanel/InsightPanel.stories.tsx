import { expect, waitFor } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { InsightPanel } from './InsightPanel';

const meta = preview.meta({
  title: 'AI Insight/InsightPanel',
  component: InsightPanel,
  parameters: { layout: 'padded' },
  args: { position: { moves: [0, 4, 1], firstPlayer: 'X' } },
  decorators: [
    (Story) => (
      <div className="w-[52rem] max-w-full">
        <Story />
      </div>
    ),
  ],
});

export const MidGame = meta.story({
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('tree', { name: 'Search tree' })).toBeVisible();
    const before = canvas.getAllByRole('treeitem').length;
    const truncated = canvas
      .getAllByRole('treeitem')
      .find((node) => node.getAttribute('aria-label')?.includes('best line, more moves below'));
    if (!truncated) throw new Error('expected a truncated node on the best line');
    await userEvent.click(truncated);
    await waitFor(async () => {
      await expect(canvas.getAllByRole('treeitem').length).toBeGreaterThan(before);
    });
  },
});

export const EmptyBoard = meta.story({ args: { position: { moves: [], firstPlayer: 'X' } } });

export const GameOver = meta.story({
  args: { position: { moves: [0, 3, 1, 4, 2], firstPlayer: 'X' } },
});
