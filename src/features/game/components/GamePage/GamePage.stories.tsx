import { expect } from 'storybook/test';

import preview from '../../../../../.storybook/preview';
import { withGame } from '../../test/withGame';
import { GamePage } from './GamePage';

const meta = preview.meta({
  title: 'Game/GamePage',
  component: GamePage,
  parameters: { layout: 'fullscreen' },
  decorators: [withGame({ frameClassName: 'w-full' })],
});

export const FullGame = meta.story({
  play: async ({ canvas, userEvent }) => {
    for (const name of ['top left', 'middle left', 'top center', 'center', 'top right']) {
      await userEvent.click(canvas.getByRole('button', { name: `${name}, empty` }));
    }
    await expect(canvas.getByTestId('status-text')).toHaveTextContent('X wins');
    await expect(canvas.getByRole('status')).toHaveTextContent('X wins.');
  },
});
