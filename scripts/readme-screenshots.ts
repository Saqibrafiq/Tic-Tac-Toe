import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { type Browser, chromium, type Page } from 'playwright';
import { preview } from 'vite';

/**
 * Renders the README screenshots into docs/images from the production build (run `pnpm build`
 * first): a won game and the AI Insight view in both themes, and the game on a phone.
 */
const OUTPUT = fileURLToPath(new URL('../docs/images/', import.meta.url));
const PORT = 4180;
const BASE_URL = `http://localhost:${String(PORT)}`;
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
/** Squares in reading order, as the board names them. */
const CELL_NAMES = [
  'top left',
  'top center',
  'top right',
  'middle left',
  'center',
  'middle right',
  'bottom left',
  'bottom center',
  'bottom right',
];
/** X wins along the top row. */
const WINNING_GAME = [0, 3, 1, 4, 2];
/** Reduced motion: no confetti, and every mark is fully drawn when the screenshot is taken. */
const PREFERENCES = JSON.stringify({ state: { sound: false, motion: 'reduce' }, version: 1 });

type Theme = 'light' | 'dark';

async function openPage(browser: Browser, theme: Theme, viewport: typeof DESKTOP) {
  const page = await browser.newPage({
    viewport,
    colorScheme: theme,
    isMobile: viewport === PHONE,
    hasTouch: viewport === PHONE,
    serviceWorkers: 'block',
  });
  await page.addInitScript((preferences) => {
    localStorage.setItem('tttlab-preferences', preferences);
  }, PREFERENCES);
  return page;
}

async function playMoves(page: Page, moves: readonly number[]) {
  await page.goto(`${BASE_URL}/play`);
  await page.getByRole('radio', { name: '2 players' }).click();
  const board = page.getByRole('grid', { name: 'Game board' });
  for (const index of moves) {
    await board.getByRole('button', { name: new RegExp(`^${CELL_NAMES[index] ?? ''},`) }).click();
  }
}

async function settle(page: Page) {
  // A string runs in the page; this config has no DOM types.
  await page.waitForFunction("document.fonts.status === 'loaded'");
  await page.waitForTimeout(500);
}

async function shoot(page: Page, name: string) {
  await settle(page);
  await page.screenshot({ path: `${OUTPUT}${name}.png` });
  console.info(`Wrote docs/images/${name}.png`);
  await page.close();
}

await mkdir(OUTPUT, { recursive: true });
const server = await preview({ preview: { port: PORT, strictPort: true, open: false } });
const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark'] as const) {
    const game = await openPage(browser, theme, DESKTOP);
    await playMoves(game, WINNING_GAME);
    await shoot(game, `game-${theme}`);

    const insight = await openPage(browser, theme, DESKTOP);
    await insight.goto(`${BASE_URL}/insight?moves=40`);
    await insight.getByRole('tree').waitFor();
    await shoot(insight, `insight-${theme}`);
  }
  const phone = await openPage(browser, 'dark', PHONE);
  await playMoves(phone, [4, 0, 2]);
  await shoot(phone, 'phone-dark');
} finally {
  await browser.close();
  await server.close();
}
