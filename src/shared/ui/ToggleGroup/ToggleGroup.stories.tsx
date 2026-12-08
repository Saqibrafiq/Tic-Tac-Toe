import { Monitor, Moon, Sun } from 'lucide-react';
import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ToggleGroup, ToggleGroupItem } from './ToggleGroup';

const meta = preview.meta({
  title: 'Design System/ToggleGroup',
  component: ToggleGroup,
});

export const ThemePicker = meta.story({
  render: () => (
    <ToggleGroup type="single" defaultValue="system" aria-label="Theme">
      <ToggleGroupItem value="light" aria-label="Light">
        <Sun aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="dark" aria-label="Dark">
        <Moon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="system" aria-label="System">
        <Monitor aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Dark' }));
    await expect(canvas.getByRole('radio', { name: 'Dark' })).toBeChecked();
  },
});

export const Multiple = meta.story({
  render: () => (
    <ToggleGroup type="multiple" aria-label="Board overlays">
      <ToggleGroupItem value="coords" size="sm">
        Coordinates
      </ToggleGroupItem>
      <ToggleGroupItem value="hints" size="sm">
        Hints
      </ToggleGroupItem>
    </ToggleGroup>
  ),
});
