import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

import { expect, SAVED_RECORDS, test } from './fixtures';

/** WCAG 2.2 A and AA, plus axe's best practices. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/**
 * Scans the page, or only `scope` while a modal is open: Radix then hides the rest of the page
 * from assistive technology, which axe would report as a page without a main region or heading.
 */
async function expectNoViolations(page: Page, scope?: string) {
  let builder = new AxeBuilder({ page }).withTags(TAGS);
  if (scope) builder = builder.include(scope);
  const { violations } = await builder.analyze();
  // Readable failure output: rule, impact and the first offending element.
  expect(
    violations.map(
      ({ id, impact, nodes }) => `${id} (${String(impact)}): ${nodes[0]?.target.join(' ') ?? ''}`,
    ),
  ).toEqual([]);
}

const ROUTES = [
  { path: '/', ready: 'Tic-Tac-Toe Lab' },
  { path: '/play', ready: 'Play' },
  { path: '/insight?moves=40', ready: 'Analyse a position' },
  { path: '/stats', ready: 'Stats' },
  { path: '/settings', ready: 'Settings' },
  { path: '/missing', ready: 'Page not found' },
] as const;

for (const theme of ['light', 'dark'] as const) {
  test.describe(`accessibility, ${theme} theme`, { tag: '@a11y' }, () => {
    test.use({ colorScheme: theme });

    test.beforeEach(async ({ page }) => {
      await page.addInitScript((saved) => {
        localStorage.setItem('tttlab-game', JSON.stringify(saved));
      }, SAVED_RECORDS);
    });

    for (const { path, ready } of ROUTES) {
      test(`${path} has no violations`, async ({ page, shell }) => {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1, name: ready })).toBeAttached();
        if (path.startsWith('/insight')) await expect(page.getByRole('tree')).toBeVisible();
        await shell.settle();
        await expectNoViolations(page);
      });
    }

    test('a finished game with the Insight panel open has no violations', async ({
      game,
      page,
      shell,
    }) => {
      await game.goto();
      await game.setMode('2 players');
      await game.play(0, 3, 1, 4, 2);
      await page.getByRole('button', { name: 'Show AI Insight' }).click();
      await expect(page.getByText(/The game is over/)).toBeVisible();
      await shell.settle();
      await expectNoViolations(page);
    });

    test('open dialogs and menus have no violations', async ({ page, shell, isMobile }) => {
      await shell.goto('/stats');
      await page.getByRole('button', { name: 'Reset stats' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await shell.settle();
      await expectNoViolations(page, '[role="dialog"]');
      await page.keyboard.press('Escape');

      if (isMobile) {
        await page.getByRole('button', { name: 'Open menu' }).click();
        await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
      } else {
        await page.getByRole('button', { name: 'Language' }).click();
        await expect(page.getByRole('menu')).toBeVisible();
      }
      await shell.settle();
      await expectNoViolations(page, isMobile ? '[role="dialog"]' : '[role="menu"]');
    });
  });
}
