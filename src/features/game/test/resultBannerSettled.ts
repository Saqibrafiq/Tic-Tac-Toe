import { expect, waitFor } from 'storybook/test';

/** Slow CI runners can take well over a second to finish the fade-in. */
const SETTLE_TIMEOUT_MS = 5000;

/**
 * Story play functions: waits until the result banner has finished fading in, so the
 * accessibility check that follows measures its colours fully opaque.
 */
export async function resultBannerSettled(canvasElement: HTMLElement) {
  await waitFor(
    async () => {
      const banner = canvasElement.querySelector('[data-testid="result-banner"]');
      await expect(banner).toHaveStyle({ opacity: '1' });
    },
    { timeout: SETTLE_TIMEOUT_MS },
  );
}
