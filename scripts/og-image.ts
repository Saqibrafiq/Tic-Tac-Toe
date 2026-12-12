import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

/** Renders scripts/og-image.html to public/og-image.png, the link-preview image. */
const SIZE = { width: 1200, height: 630 };
const source = new URL('og-image.html', import.meta.url);
const output = fileURLToPath(new URL('../public/og-image.png', import.meta.url));

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: SIZE });
  await page.goto(source.href);
  // A string runs in the page; this config has no DOM types.
  await page.waitForFunction("document.fonts.status === 'loaded'");
  await page.screenshot({ path: output });
  console.info(`Wrote ${output}`);
} finally {
  await browser.close();
}
