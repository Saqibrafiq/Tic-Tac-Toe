import { expect } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { GameControls } from './GameControls';

const meta = preview.meta({ title: 'Game/GameControls', component: GameControls });

export const NewGame = meta.story({
  decorators: [withGame()],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Redo' })).toBeDisabled();
  },
});

export const MidGame = meta.story({
  decorators: [withGame({ moves: [4, 0] })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(canvas.getByRole('button', { name: 'Redo' })).toBeEnabled();
  },
});
