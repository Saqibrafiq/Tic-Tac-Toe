import { expect, SAVED_RECORDS, test } from './fixtures';

/*
 * Key screens, light and dark, with animations disabled. Baselines are rendered on Linux
 * (CI or `pnpm e2e:update-snapshots`, which uses the Playwright Docker image).
 */
test.skip(process.platform !== 'linux', 'Baselines are rendered on Linux');

test.beforeEach(async ({ page }) => {
  await page.addInitScript((saved) => {
    localStorage.setItem('tttlab-game', JSON.stringify(saved));
    // Reduced motion: no confetti or transitions in screenshots.
    localStorage.setItem(
      'tttlab-preferences',
      JSON.stringify({ state: { sound: false, motion: 'reduce' }, version: 1 }),
    );
  }, SAVED_RECORDS);
});

for (const theme of ['light', 'dark'] as const) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });

    test('home', async ({ shell, page }) => {
      await shell.goto('/');
      await shell.settle();
      await expect(page).toHaveScreenshot(`home-${theme}.png`, { fullPage: true });
    });

    test('game in progress', async ({ game, page, shell }) => {
      await game.goto();
      await game.setMode('2 players');
      await game.play(4, 0, 8);
      await shell.settle();
      await expect(page).toHaveScreenshot(`play-${theme}.png`, { fullPage: true });
    });

    test('won game', async ({ game, shell }) => {
      await game.goto();
      await game.setMode('2 players');
      await game.play(0, 3, 1, 4, 2);
      await shell.settle();
      await expect(game.board).toHaveScreenshot(`board-won-${theme}.png`);
    });

    test('analysis', async ({ insight, page, shell }) => {
      await insight.goto('?moves=40');
      await shell.settle();
      // Search time varies run to run.
      await expect(page).toHaveScreenshot(`insight-${theme}.png`, {
        fullPage: true,
        mask: [insight.stats.getByText(/ ms$/)],
      });
    });

    test('stats', async ({ shell, page }) => {
      await shell.goto('/stats');
      await shell.settle();
      await expect(page).toHaveScreenshot(`stats-${theme}.png`, { fullPage: true });
    });

    test('settings', async ({ shell, page }) => {
      await shell.goto('/settings');
      await shell.settle();
      await expect(page).toHaveScreenshot(`settings-${theme}.png`, { fullPage: true });
    });
  });
}

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('game', async ({ game, page, shell }) => {
    await game.goto();
    await game.setMode('2 players');
    await game.play(4, 0);
    await shell.settle();
    await expect(page).toHaveScreenshot('play-phone.png', { fullPage: true });
  });
});
