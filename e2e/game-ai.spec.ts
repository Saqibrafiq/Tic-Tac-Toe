import { expect, test } from './fixtures';

/** The result banner's tone for each final status. */
const RESULT_TONES: Readonly<Record<string, string>> = {
  'You win': 'win',
  'Computer wins': 'loss',
  Draw: 'draw',
};

test.describe('against the computer', () => {
  test.beforeEach(async ({ game }) => {
    await game.goto();
    await game.setMode('vs computer');
  });

  for (const difficulty of ['Easy', 'Medium', 'Unbeatable'] as const) {
    test(`plays a whole game on ${difficulty}`, async ({ game, page }) => {
      await game.setDifficulty(difficulty);
      const result = await game.playUntilOver();
      expect(result).toMatch(/^(You win|Computer wins|Draw)$/);
      if (difficulty === 'Unbeatable') expect(result).not.toBe('You win');
      // Every ending is spelled out, not only wins.
      await expect(game.result).toHaveAttribute('data-tone', RESULT_TONES[result] ?? '');

      // The finished game is counted on the stats page.
      await game.control('New game').click();
      await game.shell.navigateTo('Stats');
      await expect(page.getByRole('table', { name: 'Results by difficulty' })).toContainText(
        `${difficulty}1`,
      );
    });
  }

  test('the computer opens when it moves first', async ({ game }) => {
    await game.setFirstPlayer('Computer');
    await expect(game.status).toHaveText('Your move');
    await expect(game.board.getByRole('button', { name: /, O$/ })).toHaveCount(1);
  });

  test('undo takes back the computer’s reply too', async ({ game }) => {
    await game.play(4);
    await expect(game.status).toHaveText('Your move');
    await game.control('Undo').click();
    await expect(game.board.getByRole('button', { name: /, empty$/ })).toHaveCount(9);
  });
});
