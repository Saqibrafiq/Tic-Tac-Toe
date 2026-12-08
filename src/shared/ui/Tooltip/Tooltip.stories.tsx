import { Undo2 } from 'lucide-react';
import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { IconButton } from '../IconButton/IconButton';
import { Kbd } from '../Kbd/Kbd';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './Tooltip';

const meta = preview.meta({
  title: 'Design System/Tooltip',
  component: TooltipContent,
  decorators: [
    (Story) => (
      <TooltipProvider delayDuration={0}>
        <Story />
      </TooltipProvider>
    ),
  ],
});

export const WithShortcut = meta.story({
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton label="Undo" icon={<Undo2 />} variant="outline" />
      </TooltipTrigger>
      <TooltipContent>
        Undo{' '}
        <Kbd className="border-transparent bg-accent-foreground/15 text-accent-foreground">
          Ctrl Z
        </Kbd>
      </TooltipContent>
    </Tooltip>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Undo' }));
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('tooltip')).toHaveTextContent('Undo');
  },
});
