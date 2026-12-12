import { expect, test } from './fixtures';

test.describe('AI Insight', () => {
  test('the game shows the search for the current position and opens it full-page', async ({
    game,
    page,
    insight,
  }) => {
    await game.goto();
    await game.play(4);
    await page.getByRole('button', { name: 'Show AI Insight' }).click();
    await expect(insight.tree).toBeVisible();
    await expect(page.getByText('Scores are for O, the player to move.')).toBeVisible();

    await page.getByRole('link', { name: 'Open in AI Insight' }).click();
    await expect(page).toHaveURL('/insight?moves=4');
    await expect(insight.cell(4)).toHaveAccessibleName('center, X');
  });

  test('analysing a position keeps it in the address', async ({ insight, page }) => {
    await insight.goto('?moves=40');
    await expect(insight.stats).toContainText('Positions searched');
    await insight.cell(2).click();
    await expect(page).toHaveURL('/insight?moves=402');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page).toHaveURL('/insight?moves=40');
    await page.getByRole('button', { name: 'Clear board' }).click();
    await expect(page).toHaveURL('/insight');
  });

  test('the tree works with the keyboard', async ({ insight, page, isMobile }) => {
    test.skip(isMobile, 'Phones have no keyboard');
    await insight.goto('?moves=40');
    const root = insight.focusedItem();
    await root.focus();
    await expect(root).toHaveAccessibleName(/^Current position/);
    await page.keyboard.press('ArrowDown');
    await expect(insight.focusedItem()).toHaveAccessibleName(/^X plays/);
    await expect(insight.focusedItem()).toBeFocused();
    await page.keyboard.press('End');
    await expect(insight.focusedItem()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(insight.focusedItem()).toHaveAccessibleName(/^Current position/);
  });

  test('an illegal address falls back to the empty board', async ({ insight }) => {
    await insight.goto('?moves=44');
    await expect(insight.cell(4)).toHaveAccessibleName('center, empty');
  });
});
