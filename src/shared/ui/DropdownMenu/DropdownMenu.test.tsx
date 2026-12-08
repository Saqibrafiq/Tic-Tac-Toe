import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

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

function GameMenu(props: { onRestart: () => void; onSound: (on: boolean) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Game</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Game</DropdownMenuLabel>
        <DropdownMenuItem onSelect={props.onRestart}>Restart</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">Reset stats</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={false} onCheckedChange={props.onSound}>
          Sound
        </DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value="x">
          <DropdownMenuRadioItem value="x">X starts</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="o">O starts</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe('DropdownMenu', () => {
  it('opens from the keyboard and runs the selected item', async () => {
    const onRestart = vi.fn();
    render(<GameMenu onRestart={onRestart} onSound={vi.fn()} />);

    screen.getByRole('button', { name: 'Game' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Restart' }));

    expect(onRestart).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('exposes checkbox and radio items with their state', async () => {
    const onSound = vi.fn();
    render(<GameMenu onRestart={vi.fn()} onSound={onSound} />);

    screen.getByRole('button', { name: 'Game' }).focus();
    await userEvent.keyboard('{Enter}');

    expect(screen.getByRole('menuitemradio', { name: 'X starts' })).toBeChecked();
    expect(screen.getByRole('menuitem', { name: 'Reset stats' })).toHaveClass('text-danger');
    await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Sound' }));
    expect(onSound).toHaveBeenCalledWith(true);
  });
});
