import { expect } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { resultBannerSettled } from '../../test/resultBannerSettled';
import { withGame } from '../../test/withGame';
import { GamePage } from './GamePage';

const meta = preview.meta({
  title: 'Game/GamePage',
  component: GamePage,
  parameters: { layout: 'fullscreen' },
  decorators: [withGame({ frameClassName: 'w-full' })],
});

export const FullGame = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    for (const name of ['top left', 'middle left', 'top center', 'center', 'top right']) {
      await userEvent.click(canvas.getByRole('button', { name: `${name}, empty` }));
    }
    await expect(canvas.getByTestId('status-text')).toHaveTextContent('X wins');
    await expect(canvas.getByRole('status')).toHaveTextContent('X wins.');
    await resultBannerSettled(canvasElement);
  },
});

export const VsComputer = meta.story({
  decorators: [withGame({ mode: 'ai', frameClassName: 'w-full' })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'top left, empty' }));
    // The computer (main-thread fallback in Storybook) replies after its thinking delay.
    await expect(await canvas.findByText('Your move', {}, { timeout: 3000 })).toBeVisible();
    await expect(canvas.getByRole('status')).toHaveTextContent(/Computer played/);
  },
});
