import { expect } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { resultBannerSettled } from '../../test/resultBannerSettled';
import { withGame } from '../../test/withGame';
import { ResultBanner } from './ResultBanner';

const meta = preview.meta({ title: 'Game/ResultBanner', component: ResultBanner });

const frame = 'w-md';

const settle = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  await resultBannerSettled(canvasElement);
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
    await resultBannerSettled(canvasElement);
    await expect(canvas.getByText('The computer wins')).toBeVisible();
  },
});

export const Draw = meta.story({
  decorators: [withGame({ moves: [0, 1, 2, 4, 3, 5, 7, 6, 8], frameClassName: frame })],
  play: async ({ canvas, canvasElement }) => {
    await resultBannerSettled(canvasElement);
    await expect(canvas.getByText('It’s a draw')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Play again' })).toBeEnabled();
  },
});
