import { fileURLToPath, URL } from 'node:url';

import babel from '@rolldown/plugin-babel';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

const TEST_MODE = 'test';

/** Dark surface behind the installed app's splash screen and title bar. */
const APP_BACKGROUND = '#09090b';

/**
 * Installable, offline-first PWA (ADR 0013): every built file is precached, updates wait for the
 * person to accept them (registered by src/app/pwa/registerPwa.ts), and icons are generated from
 * public/logo.svg by pwa-assets.config.ts.
 */
const pwa = VitePWA({
  registerType: 'prompt',
  injectRegister: false,
  pwaAssets: { config: true, overrideManifestIcons: true, injectThemeColor: false },
  manifest: {
    name: 'Tic-Tac-Toe Lab',
    short_name: 'TTT Lab',
    description:
      'Play tic-tac-toe against a friend or a minimax AI, and see how the AI searches every move.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: APP_BACKGROUND,
    theme_color: APP_BACKGROUND,
    categories: ['games', 'education'],
    shortcuts: [
      { name: 'Play', url: '/play' },
      { name: 'AI Insight', url: '/insight' },
    ],
  },
  workbox: {
    // The plugin adds the web manifest itself; listing it here too would precache it twice.
    globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
    navigateFallback: '/index.html',
    cleanupOutdatedCaches: true,
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // The compiler's memo-cache branches only run on re-render and would skew unit coverage.
    // It is a semantics-preserving optimisation, so unit tests use plain components and the
    // E2E suite exercises the compiled build.
    ...(mode === TEST_MODE ? [] : [babel({ presets: [reactCompilerPreset()] })]),
    tailwindcss(),
    ...(mode === TEST_MODE ? [] : [pwa]),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2023',
    sourcemap: true,
  },
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.stories.tsx',
        'src/test/**',
        'src/features/*/test/**',
        'src/app/test/**',
        'src/app/main.tsx',
        // One-line entry that only calls Comlink's expose(); its service is unit-tested.
        'src/workers/*.worker.ts',
      ],
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90,
        'src/domain/**': {
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100,
        },
      },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          setupFiles: ['./src/test/setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
          restoreMocks: true,
          unstubGlobals: true,
        },
      },
      {
        extends: true,
        // Runs every story as a test in a real browser: render, play() interactions and axe checks.
        plugins: [
          storybookTest({ configDir: fileURLToPath(new URL('./.storybook', import.meta.url)) }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
}));
