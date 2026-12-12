import { expect, type Locator, type Page } from '@playwright/test';

export type NavTarget = 'Play' | 'AI Insight' | 'Stats' | 'Settings';

/** The layout around every page: header navigation, menus and the main region. */
export class AppShell {
  readonly page: Page;
  readonly main: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async goto(path = '/') {
    await this.page.goto(path);
    await expect(this.heading).toBeVisible();
  }

  /** Uses the header links on wide screens and the drawer on phones. */
  async navigateTo(target: NavTarget) {
    const menuButton = this.page.getByRole('button', { name: 'Open menu' });
    const headerLink = this.page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: target, exact: true });
    // The phone menu loads lazily: wait until one of the two is on screen before choosing.
    await expect(menuButton.or(headerLink)).toBeVisible();
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await this.page
        .getByRole('dialog', { name: 'Menu' })
        .getByRole('link', { name: target })
        .click();
    } else {
      await headerLink.click();
    }
  }

  async chooseTheme(theme: 'Light' | 'Dark' | 'System') {
    await this.page.getByRole('button', { name: 'Theme' }).click();
    await this.page.getByRole('menuitemradio', { name: theme }).click();
  }

  async chooseLanguage(language: 'English' | 'Deutsch' | 'Français') {
    await this.page.getByRole('button', { name: /^(Language|Sprache|Langue)$/ }).click();
    await this.page.getByRole('menuitemradio', { name: language }).click();
  }

  /**
   * Lets page transitions and entrance animations finish before checking the screen.
   * Endless animations (spinners, pulses) and paused ones are skipped, and the wait is capped.
   */
  async settle() {
    await this.page.evaluate(() => {
      const finished = Promise.all(
        document
          .getAnimations()
          .filter(
            (animation) =>
              animation.playState === 'running' &&
              animation.effect?.getTiming().iterations !== Infinity,
          )
          .map((animation) => animation.finished.catch(() => null)),
      );
      const cap = new Promise((resolve) => setTimeout(resolve, 1500));
      return Promise.race([finished, cap]);
    });
  }
}
