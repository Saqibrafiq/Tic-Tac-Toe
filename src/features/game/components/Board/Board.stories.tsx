import { expect } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { Board } from './Board';

const meta = preview.meta({
  title: 'Game/Board',
  component: Board,
});

export const Empty = meta.story({
  decorators: [withGame()],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'center, empty' }));
    await expect(canvas.getByRole('button', { name: 'center, X' })).toBeInTheDocument();
  },
});

export const KeyboardPlay = meta.story({
  decorators: [withGame()],
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}');
    await expect(canvas.getByRole('button', { name: 'center, X' })).toHaveFocus();
  },
});

export const InProgress = meta.story({ decorators: [withGame({ moves: [4, 0, 2] })] });

export const Won = meta.story({
  decorators: [withGame({ moves: [0, 3, 1, 4, 2] })],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'top left, X, winning line' })).toBeVisible();
  },
});

export const Draw = meta.story({ decorators: [withGame({ moves: [0, 1, 2, 4, 3, 5, 7, 6, 8] })] });
