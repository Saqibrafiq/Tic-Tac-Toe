import { expect, SAVED_RECORDS, test } from './fixtures';

test.describe('preferences and persistence', () => {
  test('the theme applies at once and survives a reload', async ({ page, shell }) => {
    await shell.goto('/');
    await shell.chooseTheme('Dark');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await shell.chooseTheme('Light');
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('the language switches everything and survives a reload', async ({ page, shell }) => {
    await shell.goto('/');
    await shell.chooseLanguage('Deutsch');
    await expect(page.getByRole('link', { name: 'Jetzt spielen' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.reload();
    await expect(page.getByRole('link', { name: 'Jetzt spielen' })).toBeVisible();

    await shell.chooseLanguage('Français');
    await expect(page.getByRole('link', { name: 'Jouer maintenant' })).toBeVisible();
  });

  test('a game in progress survives a reload', async ({ game, page }) => {
    await game.goto();
    await game.play(4, 0);
    await page.reload();
    await expect(game.cell(4)).toHaveAccessibleName('center, X');
    await expect(game.cell(0)).toHaveAccessibleName('top left, O');
    await expect(game.status).toHaveText('X to move');
  });

  test('settings change the game setup and motion', async ({ page, shell }) => {
    await shell.goto('/settings');
    await page.getByRole('radio', { name: 'Reduced' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    await page.getByRole('radio', { name: 'vs computer' }).click();
    await page.getByRole('radio', { name: 'Unbeatable' }).click();
    await shell.navigateTo('Play');
    await expect(page.getByRole('radio', { name: 'Unbeatable' })).toBeChecked();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  });

  test('stats show saved games and can be reset', async ({ page, shell }) => {
    await page.addInitScript((saved) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.setItem('tttlab-game', JSON.stringify(saved));
        sessionStorage.setItem('seeded', '1');
      }
    }, SAVED_RECORDS);
    await shell.goto('/stats');
    await expect(page.getByRole('group', { name: 'Against the computer' })).toContainText(
      'Win rate40%',
    );
    await page.getByRole('button', { name: 'Reset stats' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Reset stats' }).click();
    await expect(page.getByText(/No finished games yet/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/No finished games yet/)).toBeVisible();
  });
});
