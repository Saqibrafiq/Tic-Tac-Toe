import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './Dialog';

function RestartDialog() {
  return (
    <Dialog>
      <DialogTrigger>Restart</DialogTrigger>
      <DialogContent closeLabel="Close">
        <DialogHeader>
          <DialogTitle>Restart the game?</DialogTitle>
          <DialogDescription>The current board will be cleared.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

describe('Dialog', () => {
  it('opens as a labelled, described modal and focuses inside it', async () => {
    render(<RestartDialog />);

    await userEvent.click(screen.getByRole('button', { name: 'Restart' }));

    const dialog = screen.getByRole('dialog', { name: 'Restart the game?' });
    expect(dialog).toHaveAccessibleDescription('The current board will be cleared.');
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it('closes with Escape and returns focus to the trigger', async () => {
    render(<RestartDialog />);
    const trigger = screen.getByRole('button', { name: 'Restart' });

    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes with the labelled × button', async () => {
    render(<RestartDialog />);

    await userEvent.click(screen.getByRole('button', { name: 'Restart' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
