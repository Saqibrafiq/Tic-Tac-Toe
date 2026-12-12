import { expect } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { GameSetup } from './GameSetup';

const meta = preview.meta({ title: 'Game/GameSetup', component: GameSetup });

export const TwoPlayers = meta.story({ decorators: [withGame()] });

export const VsComputer = meta.story({
  decorators: [withGame({ mode: 'ai' })],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Unbeatable' }));
    await expect(canvas.getByRole('radio', { name: 'Unbeatable' })).toBeChecked();
  },
});
