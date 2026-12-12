import { expect, test } from './fixtures';

test.describe('navigation', () => {
  test('reaches every page from the header and marks the current one', async ({ page, shell }) => {
    await shell.goto('/');
    await expect(page).toHaveTitle('Tic-Tac-Toe Lab');

    for (const [target, heading, path] of [
      ['Play', 'Play', '/play'],
      ['AI Insight', 'Analyse a position', '/insight'],
      ['Stats', 'Stats', '/stats'],
      ['Settings', 'Settings', '/settings'],
    ] as const) {
      await shell.navigateTo(target);
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeAttached();
      await expect(page).toHaveTitle(
        `${heading === 'Analyse a position' ? 'AI Insight' : heading} · Tic-Tac-Toe Lab`,
      );
    }
  });

  test('moves focus to the page content after navigating', async ({ page, shell }) => {
    test.skip(test.info().project.name.startsWith('mobile'), 'Uses the desktop header links');
    await shell.goto('/');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Stats' })
      .click();
    await expect(page.getByRole('heading', { level: 1, name: 'Stats' })).toBeVisible();
    await expect(shell.main).toBeFocused();
  });

  test('opens deep links directly and shows a not-found page', async ({ page, shell }) => {
    await shell.goto('/settings');
    await expect(shell.heading).toHaveText('Settings');

    await page.goto('/no-such-page');
    await expect(shell.heading).toHaveText('Page not found');
    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await expect(page).toHaveURL('/');
  });

  test('has a skip link to the content', async ({ page, shell, browserName }) => {
    // WebKit only tabs to links with the "Press Tab to highlight each item" setting.
    test.skip(browserName === 'webkit', 'WebKit does not tab to links by default');
    await shell.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(shell.main).toBeFocused();
  });
});
