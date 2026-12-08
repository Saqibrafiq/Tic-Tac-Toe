Tic-Tac-Toe → "Tic-Tac-Toe Lab" (senior-level portfolio project)

> Put this file at `docs/AGENT_BRIEF.md` and work through it **one phase at a time**.
> After each phase: open a PR, summarise it, then **STOP and wait for my review**.

---

## 1. Goal and audience

This repo is linked from my CV (Senior Frontend Engineer / Frontend Domain Lead,
React + TypeScript). Recruiters, team leads and interviewers will read the code,
commits, PRs, CI and docs. The project must show **senior-level judgement**, not
just features:

- Clean architecture with enforced boundaries
- Modern, attractive, animated, accessible UI built on a real design system
- Thorough automated testing and quality gates
- A professional workflow: issues → small PRs → CI → review → release
- Written reasoning: every significant choice has an ADR

The game is deliberately simple so the **engineering** is what stands out.
Don't add complexity that an ADR can't justify. Over-engineering without a
reason looks junior.

Current state: a 2021 vanilla-JS version (`css/`, `js/main.js`, `index.html`,
`readme.md`) that stores state in DOM ids. No tests. Live at
https://tic-tac-toe-theta-ten.vercel.app (Vercel, old account).

The rewrite deploys from `main` to https://tic-tac-toe-lab-black.vercel.app
(Vercel project linked to this GitHub repo).

---

## 2. Global rules (apply to every phase)

### Versions

- Always install the **latest stable** version of every package
  (`pnpm add <pkg>@latest`). Check with `pnpm view <pkg> version` and read the
  current docs/migration notes before configuring. Don't rely on memory for
  config syntax, because APIs change (e.g. Tailwind v4 is CSS-first, ESLint uses
  flat config, Framer Motion is now the `motion` package imported from
  `motion/react`).
- Pin Node via `.nvmrc` (current LTS) and `"engines"`. Use **pnpm** via Corepack
  (`"packageManager"` field).

### Code standards

- TypeScript `strict` + `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride`, `verbatimModuleSyntax`. No `any`, no `@ts-ignore`, no
  non-null `!` without a comment explaining why.
- Functional React only, named exports, one component per file, colocated tests
  (`*.test.tsx`) and stories (`*.stories.tsx`).
- Immutable state, discriminated unions, exhaustive `switch` with a `never` check.
- No magic numbers or strings: use constants and design tokens.
- All user-facing text goes through i18n.

### Git workflow

- One GitHub issue per task; branch `type/short-name`; **Conventional Commits**;
  small, focused commits that tell a story.
- PR template sections: Summary · Why · How to test · Screenshots/GIF · Checklist.
- Squash-merge into `main`; `main` is protected (PR + green checks required).
- Every phase must pass locally before opening a PR:
  `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` (+ e2e once it exists).
- Never commit secrets, `.env` files or generated coverage/build output.

### When unsure

Ask me instead of guessing on product or design decisions. For technical
decisions, choose, write an ADR, and move on.

---

## 3. Target tech stack

| Area              | Choice                                                                                                                                                  | Notes                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Build             | **Vite** + `@vitejs/plugin-react`                                                                                                                       | ADR: why Vite SPA over Next.js (no SSR/SEO need, static game, faster DX)            |
| UI                | **React 19** + **React Compiler** (`babel-plugin-react-compiler`)                                                                                       | Avoid manual `useMemo`/`useCallback` unless measured                                |
| Language          | **TypeScript** (strict, see above)                                                                                                                      |                                                                                     |
| Routing           | **TanStack Router** (file-based, type-safe)                                                                                                             | Routes: `/`, `/play`, `/insight`, `/stats`, `/settings`, 404                        |
| State             | Pure domain engine + **Zustand** (with `persist` + selectors)                                                                                           | Engine is a pure reducer; store is a thin adapter                                   |
| Validation        | **Zod**                                                                                                                                                 | Validate persisted/remote state and settings                                        |
| Styling           | **Tailwind CSS v4** (CSS-first `@theme`) + `prettier-plugin-tailwindcss`                                                                                |                                                                                     |
| Components        | **shadcn/ui** on **Radix UI** primitives, **CVA** variants, `tailwind-merge` + `clsx` (`cn()` helper)                                                   | Own the code in `src/shared/ui`                                                     |
| Icons             | `lucide-react`                                                                                                                                          |                                                                                     |
| Animation         | **Motion** (`motion/react`, formerly Framer Motion)                                                                                                     | `MotionConfig reducedMotion="user"`                                                 |
| Effects           | `canvas-confetti` (win celebration, respects reduced motion)                                                                                            |                                                                                     |
| Fonts             | Geist or Inter (self-hosted via `@fontsource-variable/*`)                                                                                               |                                                                                     |
| AI                | Minimax + alpha-beta in a **Web Worker** via **Comlink**                                                                                                |                                                                                     |
| Viz               | `d3-hierarchy` for layout + custom SVG/Motion rendering                                                                                                 | For the AI search-tree view                                                         |
| i18n              | `i18next` + `react-i18next`                                                                                                                             | EN, DE, FR (I'm targeting France)                                                   |
| PWA               | `vite-plugin-pwa` (Workbox)                                                                                                                             | Installable, offline play                                                           |
| Errors            | `react-error-boundary`                                                                                                                                  | Route-level and app-level boundaries                                                |
| Perf              | `web-vitals`, Vercel Speed Insights                                                                                                                     |                                                                                     |
| Unit tests        | **Vitest** + **React Testing Library** + `@testing-library/user-event` + `@testing-library/jest-dom`                                                    |                                                                                     |
| Property tests    | **fast-check**                                                                                                                                          | Engine invariants                                                                   |
| E2E               | **Playwright** + `@axe-core/playwright`                                                                                                                 | Chromium, Firefox, WebKit, mobile viewport                                          |
| Visual regression | Playwright `toHaveScreenshot`                                                                                                                           | Stable, animation-disabled snapshots                                                |
| Component docs    | **Storybook** (latest) + a11y addon + interaction tests                                                                                                 | Deployed with the app or Chromatic                                                  |
| Lint              | **ESLint** flat config: `typescript-eslint` (strictTypeChecked), `react-hooks`, `react-refresh`, `jsx-a11y`, `eslint-plugin-boundaries`, import sorting |                                                                                     |
| Format            | Prettier + `.editorconfig`                                                                                                                              |                                                                                     |
| Git hooks         | **Husky** + **lint-staged** + **commitlint** (conventional)                                                                                             | pre-commit: lint-staged · commit-msg: commitlint · pre-push: typecheck + unit tests |
| Hygiene           | **knip** (unused files/deps/exports), **size-limit** (bundle budget)                                                                                    |                                                                                     |
| CI                | **GitHub Actions**                                                                                                                                      | See section 6                                                                       |
| Releases          | **release-please**                                                                                                                                      | Auto CHANGELOG, semver tags, GitHub Releases                                        |
| Deps              | **Renovate** or Dependabot (grouped, weekly)                                                                                                            |                                                                                     |
| Security          | CodeQL workflow, `pnpm audit` in CI, `SECURITY.md`                                                                                                      |                                                                                     |
| Deploy            | **Vercel** (preview per PR, production on `main`)                                                                                                       |                                                                                     |

---

## 4. Architecture

### Folder structure

```
src/
  app/                 # composition root: providers, router, global styles, error boundary
    providers/
    routes/            # TanStack Router file routes
    styles/            # tokens.css, globals.css
  domain/              # PURE TypeScript. No React, no DOM, no browser APIs.
    game/              # engine: types, rules, reducer, selectors
    ai/                # minimax, alpha-beta, difficulty strategies, tree builder
  features/
    game/              # board, cell, status bar, move history, controls, hooks
    ai-insight/        # search-tree visualisation
    stats/             # win/loss/draw stats, streaks
    settings/          # theme, language, sound, difficulty, first player
  shared/
    ui/                # design system components (Button, Card, Dialog, ...)
    lib/               # cn(), storage, i18n setup, utils
    hooks/             # useReducedMotion, useHotkeys, useMediaQuery, ...
  workers/             # ai.worker.ts (Comlink)
  test/                # test utils, custom render, fixtures
e2e/                   # Playwright specs, page objects
docs/
  adr/                 # architecture decision records
  architecture.md      # Mermaid diagrams (layers, data flow, worker)
```

### Enforced rules (via `eslint-plugin-boundaries`)

- `domain` imports nothing outside `domain`.
- `shared` imports nothing from `features` or `app`.
- `features` may import `domain` and `shared`, but **not other features**.
- `app` composes everything.

### Data flow

UI event → store action → `domain` reducer (pure) → new immutable state →
selectors → UI. The AI runs in a worker and returns `{ move, tree, stats }`.
Undo/redo comes from the move list (state = replay of moves).

---

## 5. Design direction

- **Look:** premium and minimal, in the style of Linear, Vercel or Raycast. Neutral zinc base, soft
  radial gradient + subtle noise background, glassy cards (`backdrop-blur`),
  `rounded-2xl`, soft layered shadows, generous spacing.
- **Player colours:** X and O each get one accent (e.g. cyan/indigo vs.
  rose/amber), defined as tokens. Contrast must pass WCAG AA in both themes.
- **Themes:** light, dark, system (no flash on load: set the class in an inline
  script before React mounts).
- **Tokens:** colour (semantic: `bg`, `surface`, `text`, `muted`, `accent`,
  `player-x`, `player-o`, `success`, `danger`), spacing, radius, shadow,
  typography scale, motion (durations, easings, springs) in `tokens.css` via
  Tailwind v4 `@theme`. Components use only tokens.
- **Animations (Motion):**
  - X and O are SVGs drawn with an animated `pathLength` stroke
  - Hover/focus preview ghost of the current player's mark
  - Winning line draws across the board; winning cells pulse
  - Turn indicator slides between players (`layoutId`)
  - Page transitions with `AnimatePresence`
  - Staggered board entrance; spring-based button press feedback
  - Confetti on win; gentle shake on invalid action
  - All motion off/reduced with `prefers-reduced-motion`
- **Responsive:** mobile-first; board fits 320px wide up to desktop; touch
  targets ≥ 44px.
- **Optional sound:** short Web Audio tones, off by default, toggle in settings.

### Design system components (`src/shared/ui`)

Button (variants: primary, secondary, ghost, outline, destructive; sizes; loading;
icon-only), IconButton, Card, Badge, Kbd, Tooltip, Dialog, Sheet/Drawer,
DropdownMenu, ToggleGroup, SegmentedControl, Switch, Select, Slider, Tabs,
Toast (sonner), Skeleton, Separator, VisuallyHidden, Spinner.
Each needs: typed props, CVA variants, forwardRef/ref-as-prop (React 19),
an accessible name, a Storybook story with all variants plus an a11y check, and unit tests.

---

## 6. CI/CD pipeline (GitHub Actions)

`ci.yml` on `pull_request` and `push: main`, with `concurrency` cancel-in-progress,
pnpm cache, and the jobs below as **required checks**:

1. **lint**: ESLint + Prettier check
2. **typecheck**: `tsc -b`
3. **unit**: Vitest with coverage (domain **100%**, overall ≥ **90%**), upload
   report artifact, coverage summary comment on PR
4. **e2e**: Playwright (3 browsers + mobile), sharded, upload HTML report +
   traces on failure
5. **a11y**: axe checks inside the Playwright suite (fail on any violation)
6. **storybook**: build + interaction/a11y test runner
7. **lighthouse**: Lighthouse CI against the preview build with budgets
   (Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100)
8. **bundle**: size-limit budget (comment diff on PR)
9. **hygiene**: knip + `pnpm audit --prod`

Other workflows: `codeql.yml`, `release-please.yml`, Renovate config.
Vercel deploys previews per PR; production on `main`.

README badges: CI, coverage, Lighthouse, license, release version, Vercel deploy.

---

## 7. Phases (one PR or a small series of PRs each, then STOP)

### Phase 0: Housekeeping

- `git tag v1.0.0-legacy` and push. Rename `master` → `main`.
- With `gh` (if available): set default branch, delete `master`, add branch
  protection, create issues and labels (`type:feat`, `type:chore`, `area:domain`,
  `area:ui`, ...) and a GitHub Project board. If `gh` isn't available, give me the
  exact manual steps.

### Phase 1: Tooling foundation

Remove the legacy files. Scaffold Vite + React + TS with pnpm. Add: strict tsconfig,
path alias `@/`, ESLint flat config (all plugins above, incl. boundaries),
Prettier, `.editorconfig`, `.nvmrc`, Husky + lint-staged + commitlint, Vitest +
RTL setup, React Compiler, knip, size-limit, the CI skeleton (lint, typecheck,
unit, build), PR/issue templates, CODEOWNERS, LICENSE (MIT), SECURITY.md,
CONTRIBUTING.md, Renovate. ADRs: 0001 Vite over Next.js, 0002 pnpm, 0003 Git
hooks and Conventional Commits.

### Phase 2: Domain engine

`src/domain/game`: types (`Player`, `Cell`, `Board`, `Line`, `GameStatus` as a
discriminated union, `GameState`), `createGame`, `play`, `evaluate`, `undo`,
`redo` (via move list and cursor), `replay(moves)`, selectors, `InvalidMoveError`.
Pure and immutable.
Tests: example-based (wins on every line, draw, invalid moves, no mutation) +
**fast-check** properties (marks count differ by ≤ 1; no moves after a win;
replay(moves) is deterministic; undo then redo returns the same state).
100% branch coverage enforced. ADR 0004: keep game rules pure and separate from the UI.

### Phase 3: Design system and theming

Tokens, light/dark/system theme with no flash, fonts, `cn()`, all components in §5
with stories and tests, Storybook set up and building in CI. ADRs 0005 Tailwind v4

- shadcn/Radix (own the code), 0006 design tokens.

### Phase 4: Game UI

Zustand store adapting the engine (with persist + Zod validation of stored
state). Board as an accessible grid (`role="grid"`, roving tabindex, arrow keys,
Enter/Space to play, `aria-live` announcements like "X played top-left. O's turn.").
Status bar, scoreboard, move history list (click to time-travel), undo/redo
buttons + keyboard shortcuts (`Ctrl/Cmd+Z`, `Shift+Ctrl/Cmd+Z`, `R` to restart),
modes: 2 players local / vs AI, choose first player. All animations in §5.
Component tests with user-event for every interaction. ADR 0007 Zustand as a thin
adapter over a pure engine.

### Phase 5: AI opponent

`src/domain/ai`: minimax with alpha-beta pruning, move ordering, memoisation by
board key; difficulties: Easy (random among legal moves), Medium (mix of best and
random, seeded RNG so tests are deterministic), Unbeatable (perfect play).
Runs in `ai.worker.ts` via Comlink with a small artificial "thinking" delay and
a loading state in the UI.
Tests: Unbeatable **never loses** in exhaustive play against every possible
opponent line; it takes an immediate win; it blocks an immediate loss; nodes
visited with alpha-beta < plain minimax (assert and report the numbers).
ADR 0008 AI in a Web Worker.

### Phase 6: AI Insight (the standout feature)

`/insight` route and a side panel during play: shows the search tree for the
current position. Use d3-hierarchy layout, render SVG nodes with Motion, colour by
score, highlight the principal variation and pruned branches, zoom/pan, collapse
subtrees, tooltip with board preview and score, and a stats header (nodes visited,
pruned, depth, time in ms). Keep it fast: depth limit / lazy expansion, render
only visible nodes, compute in the worker. Fully keyboard-navigable as a tree
(`role="tree"`). Tests + story. ADR 0009 visualising large trees with good performance.

### Phase 7: App shell and product polish

TanStack Router routes (`/`, `/play`, `/insight`, `/stats`, `/settings`, 404) with
animated transitions; app and route error boundaries with a friendly fallback;
stats page (wins/losses/draws per difficulty, streaks, persisted); settings
(theme, language, difficulty, first player, sound, reduced motion override);
i18n EN/DE/FR with a language switcher; PWA (manifest, icons, offline, install
prompt, update toast); SEO/meta + Open Graph image; web-vitals reporting.
ADRs 0010 TanStack Router, 0011 i18n, 0012 PWA strategy.

### Phase 8: E2E, accessibility, visual and performance gates

Playwright with page objects: full game vs. friend, win/draw, vs. each AI
difficulty, undo/redo/time-travel, keyboard-only game, theme + language switch,
persistence after reload, offline (PWA), insight panel interactions. axe on every
route in both themes. Visual snapshots of key screens (animations disabled).
Lighthouse CI + size-limit budgets. All jobs from §6 required on `main`.

### Phase 9: Documentation and release

README in this order:

1. Hero GIF/screenshot (light + dark), one-line pitch, badges, live demo link
2. Features
3. Tech stack (with one-line reasons)
4. Architecture overview + Mermaid diagram (layers, data flow, worker), link to
   `docs/architecture.md`
5. Key decisions (linked ADR index)
6. Quality: testing strategy (pyramid), coverage, a11y, performance numbers
7. Getting started (prerequisites, scripts table)
8. Project structure
9. Before/after: link to the `v1.0.0-legacy` tag and what changed
10. Roadmap, license

Also: `docs/architecture.md`, a complete ADR index, a CHANGELOG via release-please,
**v2.0.0** GitHub Release with notes and screenshots, repo About section with
description, website and topics (`react`, `typescript`, `vite`, `tailwindcss`,
`framer-motion`, `minimax`, `accessibility`, `playwright`, `design-system`, `pwa`).

### Phase 10 (optional): Online multiplayer

Room links with real-time play via WebSockets (PartyKit/Cloudflare Durable
Objects or a small Socket.IO server; check what's current and write an ADR). The
server validates moves with the same `domain` engine (shared code). Handles
reconnects, presence and spectators. Tests: MSW/mocked socket for unit, Playwright
with two browser contexts for E2E.

---

## 8. Definition of done (whole project)

- [ ] All phases 0–9 merged via PRs with clean Conventional Commit history
- [ ] All CI checks green and required on `main`
- [ ] Domain coverage 100%, overall ≥ 90%
- [ ] 0 axe violations; Lighthouse: Perf ≥ 95, A11y/BP/SEO 100
- [ ] Bundle within the size-limit budget; knip clean
- [ ] Works fully by keyboard and screen reader; reduced motion respected
- [ ] Installable PWA, works offline
- [ ] Storybook published and linked from README
- [ ] ≥ 10 ADRs, architecture doc with diagrams
- [ ] v2.0.0 released; live demo on Vercel updated
- [ ] At the end, write me a short "talking points" file (`docs/interview-notes.md`,
      not linked from README) covering the main decisions, trade-offs, and what
      I'd do differently at scale, so I can explain them in interviews
