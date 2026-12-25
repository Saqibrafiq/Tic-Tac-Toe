# Changelog

All notable changes to this project are documented here. From 2.0.0 on, entries are written by
[release-please](https://github.com/googleapis/release-please) from the
[Conventional Commits](https://www.conventionalcommits.org/) on `main`; the project follows
[Semantic Versioning](https://semver.org/).

## [2.1.0](https://github.com/Saqibrafiq/Tic-Tac-Toe/compare/v2.0.0...v2.1.0) (2026-12-25)


### Features

* **game:** player names, a result banner for every ending, aligned score tiles ([#12](https://github.com/Saqibrafiq/Tic-Tac-Toe/issues/12)) ([20e2235](https://github.com/Saqibrafiq/Tic-Tac-Toe/commit/20e2235e3027ef90b7f043ecc9d5f8ab17e68351))

## [2.0.0](https://github.com/Saqibrafiq/Tic-Tac-Toe/compare/v1.0.0-legacy...v2.0.0) (2026-12-13)

A complete rewrite of the 2021 vanilla-JavaScript game as Tic-Tac-Toe Lab, built in reviewed
phases. Nothing of the original code remains; it is kept under the `v1.0.0-legacy` tag.

### ⚠ Breaking changes

- The app is a new React and TypeScript single-page app with its own pages (`/play`,
  `/insight`, `/stats`, `/settings`) in place of the 2021 single page.

### Features

- **Game engine:** pure, immutable rules with play, undo, redo, jump-to-move and replay, typed
  invalid-move errors, and property-based tests of its invariants
  ([#4](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/4)).
- **Design system:** Tailwind CSS v4 design tokens with tested WCAG contrast, light, dark and
  system themes without a flash on load, and accessible components on Radix UI, documented in
  Storybook ([#5](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/5)).
- **Two-player game:** an accessible, keyboard-playable board with animated marks, a winning
  line, move history with time travel, a persisted score and screen-reader announcements
  ([#6](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/6)).
- **Computer opponent:** minimax with alpha-beta pruning at three levels (Easy, Medium,
  Unbeatable), running in a Web Worker via Comlink
  ([#7](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/7)).
- **AI Insight:** the AI's search tree during play, with scores, alpha-beta bounds, pruned
  branches and the best line, navigable by keyboard
  ([#8](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/8)).
- **App shell** ([#9](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/9)):
  - routes with lazy pages, error boundaries and a not-found page;
  - a stats page with results by difficulty and win streaks;
  - a settings page for theme, motion, language and sound;
  - an analysis board for exploring any position;
  - English, German and French, the latter two loaded on demand;
  - synthesised sound effects (off by default) and a reduced-motion setting;
  - an installable PWA that works offline, AI included;
  - meta tags, an Open Graph image, `robots.txt` and a sitemap.

### Bug fixes

- Heading levels stay in order on every page
  ([#9](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/9)).
- The web manifest is precached once
  ([#9](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/9)).
- The win confetti draws on its own canvas, hidden from screen readers
  ([#10](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/10)).

### Performance

- Stored preferences are validated without Zod, keeping it out of the first load
  ([#9](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/9)).
- The first page load skips the view transition, which had delayed the largest paint
  ([#10](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/10)).

### Quality and tooling

- Strict TypeScript, ESLint with enforced architecture boundaries, Prettier, Git hooks and
  commitlint, knip and bundle budgets, Renovate
  ([#1](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/1)).
- Playwright end-to-end tests in Chromium, Firefox, WebKit and two phones; axe on every page in
  both themes; visual snapshots; Lighthouse CI; CodeQL
  ([#10](https://github.com/Saqibrafiq/Tic-Tac-Toe/pull/10)).
- Architecture documentation, 15 ADRs, Storybook on GitHub Pages and automated releases.
