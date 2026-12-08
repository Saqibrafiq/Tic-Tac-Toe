import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Button } from '../Button/Button';
import { toast } from './toast';
import { Toaster } from './Toaster';

const meta = preview.meta({
  title: 'Design System/Toast',
  component: Toaster,
  render: () => (
    <>
      <Toaster />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => toast('Game saved', { description: 'Pick up where you left off.' })}
        >
          Show toast
        </Button>
        <Button variant="outline" onClick={() => toast.success('New version ready')}>
          Success
        </Button>
      </div>
    </>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show toast' }));
    const body = within(canvasElement.ownerDocument.body);
    const toastTitle = await body.findByText('Game saved');
    // Sonner fades toasts in; wait for the entry animation.
    await waitFor(() => expect(toastTitle).toBeVisible());
  },
});
