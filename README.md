# Tic-Tac-Toe Lab

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/game-dark.png">
  <img alt="Tic-Tac-Toe Lab: a won game, with the winning line drawn across the top row, the game setup, score and move history." src="docs/images/game-light.png">
</picture>

**Play a friend or an unbeatable AI, then see every position it searches.** A classic game
rebuilt as a showcase of frontend engineering: a pure, fully tested game engine, a minimax AI in a
Web Worker with a live view of its search tree, and an accessible, animated UI on its own design
system.

[![CI](https://github.com/Saqibrafiq/Tic-Tac-Toe/actions/workflows/ci.yml/badge.svg)](https://github.com/Saqibrafiq/Tic-Tac-Toe/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/badge/coverage-98.7%25-brightgreen)](#quality)
[![Lighthouse](https://img.shields.io/badge/lighthouse-97%E2%80%93100-brightgreen?logo=lighthouse&logoColor=white)](#quality)
[![Release](https://img.shields.io/github/v/release/Saqibrafiq/Tic-Tac-Toe)](https://github.com/Saqibrafiq/Tic-Tac-Toe/releases)
[![Vercel](https://img.shields.io/github/deployments/Saqibrafiq/Tic-Tac-Toe/Production?label=vercel&logo=vercel)](https://tic-tac-toe-lab-black.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Live demo](https://tic-tac-toe-lab-black.vercel.app)** ·
**[Storybook](https://saqibrafiq.github.io/Tic-Tac-Toe/)** ·
**[Architecture](docs/architecture.md)** · **[Decisions](docs/adr/README.md)** ·
**[Changelog](CHANGELOG.md)**

## Features

- **Two players or the computer.** Three AI levels: Easy plays at random, Medium mixes in the
  best move, Unbeatable plays perfectly with minimax and alpha-beta pruning.
- **AI Insight.** See the search tree behind every computer move: scores, alpha-beta bounds,
  pruned branches and the best line. Zoom, pan and explore it by keyboard, or set up any position
  on the analysis board.
- **Undo, redo and time travel** through the move history.
- **Stats:** results by difficulty, win rate and streaks, saved on the device.
- **Accessible:** fully playable by keyboard and screen reader, WCAG 2.2 AA contrast in both
  themes, reduced motion respected.
- **Light, dark and system themes** with no flash on load; animated marks, winning line and
  confetti.
- **English, German and French.**
- **Installable PWA** that works offline, AI included.

<p align="center">
  <img alt="AI Insight: the analysis board next to the search tree, with positions searched, branches pruned, depth and time." src="docs/images/insight-dark.png" width="72%">
  &nbsp;
  <img alt="The game on a phone, in the dark theme." src="docs/images/phone-dark.png" width="22%">
</p>

## Tech stack

| Area          | Choice                                                       | Why                                                                                  |
| ------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Build         | Vite                                                         | A static game needs no server rendering; fast builds and dev server.                 |
| UI            | React 19 with the React Compiler                             | Automatic memoisation instead of hand-written `useMemo` and `useCallback`.           |
| Language      | TypeScript, strict                                           | Discriminated unions and exhaustive checks make illegal game states unrepresentable. |
| Routing       | TanStack Router                                              | Type-safe routes and search params, with every page loaded lazily.                   |
| State         | Pure engine + Zustand                                        | Rules stay framework-free and testable; the store is a thin, persisted adapter.      |
| Validation    | Zod                                                          | Saved games are validated and replayed, so a corrupt save can't break the app.       |
| Styling       | Tailwind CSS v4 with design tokens                           | CSS-first tokens for colour, spacing, motion; components use nothing else.           |
| Components    | Radix UI + CVA, owned in `src/shared/ui`                     | Accessible primitives, with variants and code the project controls.                  |
| Animation     | Motion                                                       | Declarative, interruptible animations that honour reduced motion.                    |
| AI            | Minimax with alpha-beta in a Web Worker (Comlink)            | Search never blocks input or animation.                                              |
| Visualisation | d3-hierarchy + SVG                                           | Tree layout from d3, rendering and interaction in React.                             |
| i18n          | i18next                                                      | Typed keys; extra languages load only when chosen.                                   |
| PWA           | vite-plugin-pwa (Workbox)                                    | Precached, offline-first, updates on the person's terms.                             |
| Tests         | Vitest, Testing Library, fast-check, Playwright, axe         | From property-based engine tests to cross-browser journeys and accessibility scans.  |
| Docs          | Storybook                                                    | Every component's variants, interactions and accessibility checks, published.        |
| Quality gates | ESLint (boundaries), knip, size-limit, Lighthouse CI, CodeQL | Architecture, dead code, bundle size, performance and security checked on every PR.  |
| Workflow      | pnpm, Husky, commitlint, release-please, Renovate            | Conventional commits drive the changelog; dependencies update weekly.                |

## Architecture

The code is split into layers with one-way dependencies, enforced by ESLint: the game rules and
the AI are pure TypeScript with no React or browser APIs, features build on them, and the app
composes everything.

```mermaid
flowchart TD
    app["<b>app</b><br/>router, shell, providers, i18n, PWA"]
    features["<b>features</b><br/>game · ai-insight · stats · settings"]
    workers["<b>workers</b><br/>AI worker (Comlink)"]
    shared["<b>shared</b><br/>design system, preferences, theme"]
    domain["<b>domain</b><br/>pure rules engine and minimax AI"]

    app --> features
    app --> workers
    app --> shared
    features --> shared
    features --> domain
    workers --> domain
    workers --> shared
```

A move goes from the board to the store, through the engine's pure reducer, and back as a new
immutable state; undo and redo replay the move list. The computer's move is computed in a Web
Worker that re-validates every request with the same engine. Diagrams of the data flow, the
worker and the loading strategy are in **[docs/architecture.md](docs/architecture.md)**.

## Key decisions

Each significant choice is recorded as an architecture decision record, with the options
considered and the trade-offs. Highlights:

- [0001](docs/adr/0001-vite-spa-over-nextjs.md) Vite single-page app instead of Next.js
- [0004](docs/adr/0004-pure-domain-engine.md) Pure game rules, separate from the UI
- [0007](docs/adr/0007-zustand-store-over-the-engine.md) Zustand store as a thin engine adapter
- [0009](docs/adr/0009-ai-in-a-web-worker.md) The AI runs in a Web Worker via Comlink
- [0010](docs/adr/0010-visualising-the-search-tree.md) Visualising large search trees
- [0014](docs/adr/0014-end-to-end-and-quality-gates.md) End-to-end tests and quality gates

All 15: **[docs/adr](docs/adr/README.md)**.

## Quality

**Testing strategy.** Most tests sit at the bottom of the pyramid, where they are fast and
precise; a smaller set of journeys proves the pieces work together in real browsers.

| Level                   | Tools                      | Scope                                                                                    |
| ----------------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| Unit and property-based | Vitest, fast-check         | 437 tests. Engine invariants hold for any sequence of moves.                             |
| Components              | Testing Library, Storybook | 74 stories run as tests: render, interactions and axe.                                   |
| End to end              | Playwright, axe            | Chromium, Firefox, WebKit, Pixel 7 and iPhone 15: journeys, keyboard-only play, offline. |
| Visual                  | Playwright screenshots     | Key screens in light, dark and phone layouts, rendered in a pinned Linux image.          |

**Coverage:** 100% on the game engine and AI; 98.7% statements and 99.5% lines overall (CI
fails below 90%).

**Accessibility:** zero axe violations on every page in both themes, including open dialogs and
menus; full keyboard and screen-reader play; reduced motion respected.

**Performance** (Lighthouse CI, median of three runs):

| Page     | Desktop performance | Accessibility | Best practices | SEO |
| -------- | ------------------- | ------------- | -------------- | --- |
| Home     | 100                 | 100           | 100            | 100 |
| Play     | 99                  | 100           | 100            | 100 |
| Insight  | 99                  | 100           | 100            | 100 |
| Stats    | 99                  | 100           | 100            | 100 |
| Settings | 97                  | 100           | 100            | 100 |

Mobile scores 100 for accessibility, best practices and SEO, and 83–91 for performance on
Lighthouse's simulated slow phone; see the [roadmap](#roadmap).

**Bundle budgets** (gzipped, enforced in CI): first-load JavaScript 147.5 kB of 160 kB, lazy
JavaScript 171 kB of 185 kB, CSS 9 kB of 15 kB.

Every pull request runs lint, typecheck, unit, Storybook, end-to-end (four shards),
accessibility, visual, Lighthouse, bundle and CodeQL checks.

## Getting started

**Prerequisites:** Node.js (version in [`.nvmrc`](.nvmrc)) and pnpm through Corepack.

```sh
nvm use
corepack enable
pnpm install
pnpm dev
```

| Script            | What it does                                            |
| ----------------- | ------------------------------------------------------- |
| `pnpm dev`        | Start the dev server                                    |
| `pnpm build`      | Typecheck and build for production                      |
| `pnpm preview`    | Serve the production build                              |
| `pnpm lint`       | ESLint (with architecture boundaries) and Prettier      |
| `pnpm typecheck`  | TypeScript across the app, tests and tooling            |
| `pnpm test:ci`    | Unit tests with coverage thresholds                     |
| `pnpm storybook`  | Storybook on http://localhost:6006                      |
| `pnpm e2e`        | Playwright on the production build (after `pnpm build`) |
| `pnpm lighthouse` | Lighthouse CI on the production build                   |
| `pnpm size`       | Check bundle budgets                                    |

All scripts and the contribution workflow: **[CONTRIBUTING.md](CONTRIBUTING.md)**.

## Project structure

```text
src/
  app/        composition root: router, page routes, shell, i18n, PWA, styles
  domain/     pure TypeScript: game engine (game/) and minimax AI (ai/)
  features/   game, ai-insight, stats, settings; never import each other
  shared/     design system (ui/), preferences, theme and helpers
  workers/    the AI Web Worker and its client
e2e/          Playwright specs, page objects and visual baselines
docs/         architecture, ADRs, README images
```

## Before and after

The original 2021 version is preserved under the
[`v1.0.0-legacy`](https://github.com/Saqibrafiq/Tic-Tac-Toe/tree/v1.0.0-legacy) tag.

|               | 2021                    | Now                                                                   |
| ------------- | ----------------------- | --------------------------------------------------------------------- |
| Code          | One 128-line script     | Layered TypeScript app with enforced boundaries                       |
| State         | Kept in DOM element ids | Pure, immutable engine; persisted and validated store                 |
| Opponent      | A second person only    | Three AI levels, with the search shown live                           |
| Tests         | None                    | Unit, property-based, component, end-to-end, accessibility and visual |
| Accessibility | Mouse only              | Keyboard and screen reader, WCAG 2.2 AA, reduced motion               |
| Delivery      | Manual                  | CI on every PR, previews, automated releases                          |

## Roadmap

- **Prerender pages at build time** to bring mobile Lighthouse performance to 95 and enforce it
  in CI ([ADR 0014](docs/adr/0014-end-to-end-and-quality-gates.md)).
- **Online multiplayer:** room links with real-time play, moves validated on the server by the
  same engine.

## License

[MIT](LICENSE) © Saqib Rafiq
