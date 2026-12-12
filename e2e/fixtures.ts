import { test as base } from '@playwright/test';

import { AppShell } from './pages/AppShell';
import { GamePage } from './pages/GamePage';
import { InsightPage } from './pages/InsightPage';

/** Page objects as fixtures, so specs read as user steps. */
export const test = base.extend<{ shell: AppShell; game: GamePage; insight: InsightPage }>({
  shell: async ({ page }, use) => {
    await use(new AppShell(page));
  },
  game: async ({ page }, use) => {
    await use(new GamePage(page));
  },
  insight: async ({ page }, use) => {
    await use(new InsightPage(page));
  },
});

export { expect } from '@playwright/test';

/** A saved game state with finished games, for stats and visual tests. */
export const SAVED_RECORDS = {
  version: 3,
  state: {
    firstPlayer: 'X',
    preferredFirstPlayer: 'X',
    mode: 'ai',
    difficulty: 'medium',
    moves: [],
    cursor: 0,
    records: [
      { mode: 'ai', result: 'X', difficulty: 'easy' },
      { mode: 'ai', result: 'X', difficulty: 'easy' },
      { mode: 'ai', result: 'draw', difficulty: 'medium' },
      { mode: 'ai', result: 'O', difficulty: 'unbeatable' },
      { mode: 'ai', result: 'draw', difficulty: 'unbeatable' },
      { mode: 'local', result: 'X', difficulty: null },
    ],
  },
};
