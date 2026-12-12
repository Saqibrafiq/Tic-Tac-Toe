import { expect, test } from './fixtures';

test.describe('offline (PWA)', () => {
  test.use({ serviceWorkers: 'allow' });
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'Offline emulation with service workers is reliable in Chromium',
  );

  test('works without a network after the first visit, AI included', async ({
    page,
    context,
    insight,
  }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // The first visit installs the worker; the next load is served by it.
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
      .toBe(true);
    await expect
      .poll(() =>
        page.evaluate(async () => {
          let count = 0;
          for (const key of await caches.keys())
            count += (await (await caches.open(key)).keys()).length;
          return count;
        }),
      )
      .toBeGreaterThan(50);

    await context.setOffline(true);
    await insight.goto('?moves=40');
    await expect(insight.stats).toContainText('Positions searched');
    await page.goto('/stats');
    await expect(page.getByRole('heading', { level: 1, name: 'Stats' })).toBeVisible();
  });
});
