import { expect, type Locator, type Page } from '@playwright/test';

import { CELL_NAMES } from './GamePage';

/** /insight: the analysis board and the search tree. */
export class InsightPage {
  readonly page: Page;
  readonly board: Locator;
  readonly tree: Locator;
  readonly stats: Locator;

  constructor(page: Page) {
    this.page = page;
    this.board = page.getByRole('group', { name: 'Analysis board' });
    this.tree = page.getByRole('tree', { name: 'Search tree' });
    this.stats = page.getByRole('group', { name: 'Search statistics' });
  }

  async goto(query = '') {
    await this.page.goto(`/insight${query}`);
    await expect(this.tree).toBeVisible();
  }

  cell(index: number) {
    const name = CELL_NAMES[index] ?? '';
    return this.board.getByRole('button', { name: new RegExp(`^${name},`) });
  }

  /** The tree item that has focus (roving tabindex). */
  focusedItem() {
    return this.tree.locator('[role="treeitem"][tabindex="0"]');
  }
}
