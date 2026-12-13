import { expect, waitFor } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { ResultBanner } from './ResultBanner';

const meta = preview.meta({ title: 'Game/ResultBanner', component: ResultBanner });

const frame = 'w-md';

/** The banner fades in; accessibility checks run after it, so colours are measured fully opaque. */
async function settled(canvasElement: HTMLElement) {
  const banner = canvasElement.querySelector('[data-testid="result-banner"]');
  await waitFor(async () => {
    await expect(banner).toHaveStyle({ opacity: '1' });
  });
}

const settle = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await settled(canvasElement);
};

export const TwoPlayerWin = meta.story({
  decorators: [withGame({ moves: [0, 3, 1, 4, 2], frameClassName: frame })],
  play: settle,
});

export const YouWin = meta.story({
  decorators: [withGame({ moves: [0, 3, 1, 4, 2], mode: 'ai', frameClassName: frame })],
  play: settle,
});

export const ComputerWins = meta.story({
  decorators: [withGame({ moves: [0, 3, 1, 4, 8, 5], mode: 'ai', frameClassName: frame })],
  play: async ({ canvas, canvasElement }) => {
    await settled(canvasElement);
    await expect(canvas.getByText('The computer wins')).toBeVisible();
  },
});

export const Draw = meta.story({
  decorators: [withGame({ moves: [0, 1, 2, 4, 3, 5, 7, 6, 8], frameClassName: frame })],
  play: async ({ canvas, canvasElement }) => {
    await settled(canvasElement);
    await expect(canvas.getByText('It’s a draw')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Play again' })).toBeEnabled();
  },
});
