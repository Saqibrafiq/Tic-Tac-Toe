import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

/** App icons, generated at build time from one SVG (see ADR 0013). */
const BACKGROUND = '#18181b';

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: BACKGROUND } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: BACKGROUND } },
  },
  images: ['public/logo.svg'],
});
