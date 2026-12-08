import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Button } from '../Button/Button';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './Sheet';

const SIDES = ['right', 'left', 'top', 'bottom'] as const;

const meta = preview.meta({
  title: 'Design System/Sheet',
  component: SheetContent,
  args: { side: 'right', closeLabel: 'Close panel' },
  argTypes: { side: { control: 'inline-radio', options: SIDES } },
  render: (args) => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open panel</Button>
      </SheetTrigger>
      <SheetContent {...args}>
        <SheetTitle>Move history</SheetTitle>
        <SheetDescription>Select a move to jump back to that position.</SheetDescription>
      </SheetContent>
    </Sheet>
  ),
});

export const Right = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open panel' }));
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('dialog', { name: 'Move history' })).toBeVisible();
  },
});

export const Bottom = meta.story({ args: { side: 'bottom' } });
