import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests against the production build (`pnpm build` first; the preview server is
 * started here). Functional specs run in Chromium, Firefox, WebKit and two phones. Visual
 * snapshots run in Chromium only and are rendered on Linux (CI, or the Playwright Docker image
 * locally: `pnpm e2e:update-snapshots`), so fonts match the baselines.
 */
const CI = Boolean(process.env['CI']);
const PORT = 4173;
const BASE_URL = `http://localhost:${String(PORT)}`;
const VISUAL = /visual\.spec\.ts/;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  ...(CI ? { workers: 2 } : {}),
  reporter: CI ? [['blob'], ['github']] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // A service worker would serve cached builds between runs; the offline spec opts back in.
    serviceWorkers: 'block',
  },
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 },
  },
  webServer: {
    command: `pnpm preview --port ${String(PORT)} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: VISUAL },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: VISUAL },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: VISUAL },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] }, testIgnore: VISUAL },
    { name: 'mobile-safari', use: { ...devices['iPhone 15'] }, testIgnore: VISUAL },
    { name: 'visual', use: { ...devices['Desktop Chrome'] }, testMatch: VISUAL },
  ],
});
