import { expect, test } from './fixtures';

test.describe('two players on one device', () => {
  test.beforeEach(async ({ game }) => {
    await game.goto();
  });

  test('X wins a full game and the score counts it', async ({ game }) => {
    await expect(game.status).toHaveText('X to move');
    await game.play(0, 3, 1, 4, 2);
    await expect(game.status).toHaveText('X wins');
    await expect(game.cell(0)).toHaveAccessibleName('top left, X, winning line');
    await expect(game.cell(8)).toBeDisabled();
    await expect(game.score).toContainText('X wins1');

    await game.control('New game').click();
    await expect(game.status).toHaveText('X to move');
    await expect(game.cell(0)).toHaveAccessibleName('top left, empty');
  });

  test('a full board without a line is a draw', async ({ game }) => {
    await game.play(0, 1, 2, 4, 3, 5, 7, 6, 8);
    await expect(game.status).toHaveText('Draw');
    await expect(game.score).toContainText('Draws1');
  });

  test('undo, redo and travelling through the history', async ({ game }) => {
    await game.play(4, 0, 8);
    await game.control('Undo').click();
    await expect(game.cell(8)).toHaveAccessibleName('bottom right, empty');
    await expect(game.status).toHaveText('X to move');

    await game.control('Redo').click();
    await expect(game.cell(8)).toHaveAccessibleName('bottom right, X');

    await game.historyEntry(1).click();
    await expect(game.historyEntry(1)).toHaveAttribute('aria-current', 'step');
    await expect(game.cell(0)).toHaveAccessibleName('top left, empty');
    await expect(game.cell(4)).toHaveAccessibleName('center, X');
    await expect(game.historyEntry(3)).toContainText('(undone)');

    // Playing from the past replaces the undone moves.
    await game.play(2);
    await expect(game.historyEntry(2)).toContainText('O top right');
    await expect(game.historyEntry(3)).toHaveCount(0);
  });

  test('a taken square is announced, not played', async ({ game, page }) => {
    await game.play(4);
    // A taken square is aria-disabled but still focusable, so keyboard users get feedback.
    await game.cell(4).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('announcer')).toContainText('center is already taken.');
    await expect(game.status).toHaveText('O to move');
  });
});
