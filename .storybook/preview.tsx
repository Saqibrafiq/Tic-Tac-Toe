import '../src/app/styles/globals.css';

import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import { domMax, LazyMotion, MotionConfig } from 'motion/react';

import { initI18n } from '../src/app/i18n/i18n';

await initI18n();

const THEMES = ['light', 'dark'] as const;
type StoryTheme = (typeof THEMES)[number];

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ['autodocs'],
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [...THEMES],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' satisfies StoryTheme },
  decorators: [
    (Story, { globals }) => {
      const dark = globals['theme'] === 'dark';
      document.documentElement.classList.toggle('dark', dark);
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      return (
        <LazyMotion features={domMax} strict>
          <MotionConfig reducedMotion="user">
            <Story />
          </MotionConfig>
        </LazyMotion>
      );
    },
  ],
  parameters: {
    layout: 'centered',
    controls: { expanded: true },
    // Any axe violation fails the story's test (locally and in CI).
    a11y: { test: 'error' },
  },
});
