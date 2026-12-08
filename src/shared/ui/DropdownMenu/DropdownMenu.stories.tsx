import { MoreHorizontal, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { IconButton } from '../IconButton/IconButton';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './DropdownMenu';

function GameMenu() {
  const [sound, setSound] = useState(false);
  const [firstPlayer, setFirstPlayer] = useState('x');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label="Game options" icon={<MoreHorizontal />} variant="outline" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Game</DropdownMenuLabel>
        <DropdownMenuItem>
          <RotateCcw aria-hidden="true" /> Restart
        </DropdownMenuItem>
        <DropdownMenuCheckboxItem checked={sound} onCheckedChange={setSound}>
          Sound effects
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>First player</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={firstPlayer} onValueChange={setFirstPlayer}>
          <DropdownMenuRadioItem value="x">X</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="o">O</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 aria-hidden="true" /> Reset stats
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const meta = preview.meta({
  title: 'Design System/DropdownMenu',
  component: DropdownMenuContent,
  render: () => <GameMenu />,
});

export const Default = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Game options' }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('menuitemcheckbox', { name: 'Sound effects' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Game options' }));
    await expect(
      await body.findByRole('menuitemcheckbox', { name: 'Sound effects' }),
    ).toBeChecked();
    // Close again so the a11y check runs on the page, not on the modal menu's hidden backdrop.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
  },
});
