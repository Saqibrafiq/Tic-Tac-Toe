import { expect, test } from './fixtures';

test.describe('keyboard only', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones have no keyboard');

  test('plays a whole game with arrow keys and Enter', async ({ game, page }) => {
    await game.goto();
    // Into the board: its current square is the one tab stop.
    await game.cell(0).focus();
    await page.keyboard.press('Enter'); // X top left
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter'); // O middle left
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter'); // X top center
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space'); // O center
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter'); // X top right wins
    await expect(game.status).toHaveText('X wins');
  });

  test('undo, redo and new game shortcuts', async ({ game, page }) => {
    await game.goto();
    await game.play(4, 0);
    const modifier = process.platform === 'darwin' ? 'Meta' : 'Control';
    await page.keyboard.press(`${modifier}+z`);
    await expect(game.cell(0)).toHaveAccessibleName('top left, empty');
    await page.keyboard.press(`${modifier}+y`);
    await expect(game.cell(0)).toHaveAccessibleName('top left, O');
    await page.keyboard.press('r');
    await expect(game.board.getByRole('button', { name: /, empty$/ })).toHaveCount(9);
  });
});
