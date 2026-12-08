import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './Select';

const meta = preview.meta({
  title: 'Design System/Select',
  component: SelectTrigger,
  render: () => (
    <div className="grid w-56 gap-2">
      <label id="language-label" htmlFor="language" className="text-sm font-medium">
        Language
      </label>
      <Select defaultValue="en">
        <SelectTrigger id="language" aria-labelledby="language-label">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="en">English</SelectItem>
          <SelectItem value="de">Deutsch</SelectItem>
          <SelectItem value="fr">Français</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
});

export const Language = meta.story({
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Language' });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: 'Deutsch' }));
    await expect(trigger).toHaveTextContent('Deutsch');
  },
});
