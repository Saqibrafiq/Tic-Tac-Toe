import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from './Sheet';

describe('Sheet', () => {
  it.each([
    ['right', 'right-0'],
    ['left', 'left-0'],
    ['top', 'top-0'],
    ['bottom', 'bottom-0'],
  ] as const)('slides in from the %s', async (side, className) => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent side={side} closeLabel="Close panel">
          <SheetTitle>Move history</SheetTitle>
          <SheetDescription>Every move so far.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));

    expect(screen.getByRole('dialog', { name: 'Move history' })).toHaveClass(className);
  });

  it('closes from a SheetClose and from the × button', async () => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent closeLabel="Close panel">
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Preferences</SheetDescription>
          <SheetClose>Done</SheetClose>
        </SheetContent>
      </Sheet>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close panel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
