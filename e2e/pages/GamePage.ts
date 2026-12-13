import { expect, type Locator, type Page } from '@playwright/test';

import { AppShell } from './AppShell';

/** Squares in reading order, as the board names them. */
export const CELL_NAMES = [
  'top left',
  'top center',
  'top right',
  'middle left',
  'center',
  'middle right',
  'bottom left',
  'bottom center',
  'bottom right',
] as const;

export type Difficulty = 'Easy' | 'Medium' | 'Unbeatable';

/** Moving first, a person places at most five marks in one game. */
const MAX_PERSON_MOVES = 5;

/** /play: the board, status, controls, setup, score and history. */
export class GamePage {
  readonly page: Page;
  readonly shell: AppShell;
  readonly board: Locator;
  readonly status: Locator;
  readonly history: Locator;
  readonly score: Locator;
  /** The banner that says how a finished game ended. */
  readonly result: Locator;

  constructor(page: Page) {
    this.page = page;
    this.shell = new AppShell(page);
    this.board = page.getByRole('grid', { name: 'Game board' });
    this.status = page.getByTestId('status-text');
    this.history = page.getByRole('list').filter({ hasText: 'Game start' });
    this.score = page.locator('[data-slot="card"]').filter({ hasText: 'Score' });
    this.result = page.getByTestId('result-banner');
  }

  async goto() {
    await this.page.goto('/play');
    await expect(this.board).toBeVisible();
  }

  /** A square by index; `name` matches its label start ("center, empty", "center, X"...). */
  cell(index: number) {
    const name = CELL_NAMES[index] ?? '';
    return this.board.getByRole('button', { name: new RegExp(`^${name},`) });
  }

  async play(...cells: number[]) {
    for (const index of cells) await this.cell(index).click();
  }

  /** Two-player mode: the name field for a player. */
  nameField(player: 'X' | 'O') {
    return this.page.getByRole('textbox', { name: `Player ${player}` });
  }

  async setMode(mode: '2 players' | 'vs computer') {
    await this.page.getByRole('radio', { name: mode }).click();
  }

  async setDifficulty(difficulty: Difficulty) {
    await this.page.getByRole('radio', { name: difficulty }).click();
  }

  async setFirstPlayer(player: 'X' | 'O' | 'You' | 'Computer') {
    await this.page
      .getByRole('radiogroup', { name: 'First player' })
      .getByRole('radio', { name: player })
      .click();
  }

  control(name: 'Undo' | 'Redo' | 'New game') {
    return this.page.getByRole('group', { name: 'Game controls' }).getByRole('button', { name });
  }

  /** The history entry for move `number` (0 is the start). */
  historyEntry(number: number) {
    return this.history.getByRole('button', { name: new RegExp(`^${String(number)}\\b`) });
  }

  /** Against the computer: play the first empty square until the game ends. */
  async playUntilOver() {
    for (let move = 0; move < MAX_PERSON_MOVES; move += 1) {
      const text = (await this.status.textContent()) ?? '';
      if (/win|draw/i.test(text)) return text;
      await expect(this.status).toHaveText('Your move');
      await this.board
        .getByRole('button', { name: /, empty$/ })
        .first()
        .click();
      // The click hands the turn to the computer at once; wait for its reply or the result.
      await expect(this.status).toHaveText(/^(Your move|You win|Computer wins|Draw)$/);
    }
    return (await this.status.textContent()) ?? '';
  }
}
