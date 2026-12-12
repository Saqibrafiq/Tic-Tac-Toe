import preview from '../../../../../.storybook/preview';
import { SettingsPage } from './SettingsPage';

const meta = preview.meta({
  title: 'Settings/SettingsPage',
  component: SettingsPage,
  parameters: { layout: 'padded' },
});

export const Default = meta.story({});
