# 0014. End-to-end tests and quality gates

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Unit and story tests check parts in isolation. Phase 8 adds checks on the built app in real
browsers: whole user journeys, accessibility on every route, visual regressions, Lighthouse
scores and bundle size. All of them must run on every pull request without becoming flaky, and
each must be clear about what it guards.

## Options considered

1. **Visual baselines from the developer's machine.** No setup, but fonts and anti-aliasing
   differ between Windows, macOS and Linux, so CI would fail on pixels nobody changed.
2. **Visual baselines from the Playwright Linux image, compared in the same image in CI.**
   Pixel-identical; regenerating needs Docker locally.
3. **Lighthouse on the mobile preset only.** Lighthouse's default. Every page scores 100 for
   accessibility, best practices and SEO, but performance is 82–92: the app renders in the
   browser, the largest text on each page comes from a lazily loaded route, and the slow-phone
   simulation charges all JavaScript fetched before that paint. Reaching 95 needs pages
   prerendered to HTML at build time.
4. **Lighthouse on the desktop preset, with a mobile run alongside.** Desktop scores 98–100 on
   every page today.

## Decision

- **Playwright with page objects** (`e2e/pages`) runs against the production build
  (`pnpm preview`) in Chromium, Firefox, WebKit, a Pixel 7 and an iPhone 15. CI splits the run
  over four shards and merges them into one HTML report with traces of retried tests.
- **axe** (`@axe-core/playwright`, WCAG 2.2 AA plus best practices) checks every route in both
  themes, a finished game with the Insight panel open, and open dialogs and menus. These tests
  carry the `@a11y` tag and run as their own `a11y` job. While a modal is open, the scan is
  limited to it, because everything behind it is inert by design.
- **Visual snapshots** (option 2) cover the key screens in both themes and on a phone, with
  animations disabled and timing figures masked. `pnpm e2e:update-snapshots` regenerates them
  in the same image the `visual` job uses.
- **Lighthouse CI** (option 4) enforces Performance ≥ 95 and Accessibility, Best Practices and
  SEO = 100 on desktop. The mobile run enforces the same 100s, but only reports performance.
- **Bundle budgets** stay as in [ADR 0008](0008-bundle-budgets.md). Pull requests also get a
  comment with the size change.
- **CodeQL** scans the TypeScript and the workflows on every pull request and weekly.

## Consequences

- A broken journey, an accessibility regression, an unintended visual change or a heavier
  bundle fails a pull request before review.
- Updating a screen on purpose means running `pnpm e2e:update-snapshots` and committing the new
  baselines; reviewers see the before and after images in the diff.
- Mobile Lighthouse performance is visible on every run, but does not block. Prerendering the
  routes at build time is the way to close that gap, and would make the mobile check blocking.
- WebKit on Windows crashes intermittently under Playwright. Locally, use Chromium and Firefox,
  or the Linux image; CI runs on Linux.
