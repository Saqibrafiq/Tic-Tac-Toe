# Interview talking points

Short notes for explaining Tic-Tac-Toe Lab: what was decided, what it cost, and what would change
at a larger scale. Each point links to the ADR with the full reasoning.

## The one-minute pitch

A deliberately simple game, so the engineering is what stands out. The rules are a pure
TypeScript engine with 100% coverage and property-based tests. A minimax AI runs in a Web Worker,
and its whole search tree can be explored live. The UI sits on an owned, token-based design
system, is fully accessible, works offline, and every pull request passes about fifteen quality
gates, from architecture boundaries to Lighthouse.

## Main decisions and their trade-offs

**Vite SPA, not Next.js** ([0001](adr/0001-vite-spa-over-nextjs.md)).
The game has no server data and no SEO beyond the home page, so server rendering would add
complexity for nothing. The cost showed up later: mobile Lighthouse performance is 83–91,
because the main text only appears after JavaScript runs. Prerendering at build time would fix
it without a server.

**Pure domain engine** ([0004](adr/0004-pure-domain-engine.md)).
Rules have no React, DOM or packages, enforced by ESLint. That makes them trivially testable
(including fast-check invariants such as "a finished game never accepts a move"), and reusable:
the worker and a future multiplayer server validate moves with the same code.

**State = replay of moves** ([0007](adr/0007-zustand-store-over-the-engine.md)).
The store keeps a move list and a cursor; undo, redo and history are just moving the cursor.
Persisted data is validated and replayed, so a tampered save cannot produce an impossible
board. Trade-off: replaying costs a little CPU, which is irrelevant for nine squares, but at
scale you would snapshot periodically (as event-sourced systems do).

**Zustand as a thin adapter.** The store owns no rules; it calls the reducer and turns engine
errors into UI events. Zustand over Redux Toolkit, which is more machinery than one feature
needs; over `useReducer` and context, because every consumer would re-render on every change and
persistence, versioning and validation would be hand-written.

**AI in a Web Worker via Comlink** ([0009](adr/0009-ai-in-a-web-worker.md)).
An unbeatable search on an empty board would block the main thread. Requests are plain data and
re-validated in the worker; a seed makes answers reproducible in tests. The worker starts
lazily and keeps a cache of solved positions.

**Visualising the search tree** ([0010](adr/0010-visualising-the-search-tree.md)).
d3-hierarchy only for layout, React and SVG for rendering, so it stays accessible (ARIA tree,
roving focus, keyboard expand and collapse). Only two levels are sent at first; opening a node
re-searches it with the alpha-beta window it originally had, which reproduces exactly the
subtree the full search saw. Only nodes in the viewport are drawn, so thousands of positions
never become thousands of DOM nodes.

**Owned design system** ([0005](adr/0005-tailwind-v4-and-owned-radix-components.md),
[0006](adr/0006-design-tokens.md)).
Radix for behaviour and accessibility, CVA for variants, Tailwind v4 tokens as the only visual
values. Contrast of every token pair is unit-tested. The shadcn approach: the code lives in the
repo, so it can be changed without fighting a library.

**Bundle budgets per kind** ([0008](adr/0008-bundle-budgets.md)).
Separate limits for first-load and lazy JavaScript, so moving code out of the first load is
rewarded rather than hidden in one total. Pages, Motion, the store and the AI all load on demand.

**PWA that waits for consent to update** ([0013](adr/0013-pwa-strategy.md)).
Everything is precached, so it works offline; updates are offered, not forced, so a game is
never interrupted. Trade-off: a deploy reaches people only when they accept or reopen.

**Testing pyramid and gates** ([0014](adr/0014-end-to-end-and-quality-gates.md)).
Most confidence comes from fast unit and property tests; Playwright covers journeys in five
browser and device profiles; axe runs on every page in both themes. Visual baselines are rendered
in a pinned Linux Docker image, because fonts differ between operating systems.

**Release automation** ([0015](adr/0015-releases-and-published-docs.md)).
release-please reads Conventional Commits. Four early PRs were squash-merged with
non-conventional titles, so I wrote 2.0.0 by hand, bootstrapped automation after it, and added
a CI check on PR titles so the gap cannot happen again. A good example of fixing the process,
not just the symptom.

## Things that went wrong and what I learned

- **Mobile performance target missed.** Desktop scores 97–100, mobile 83–91. I measured instead
  of guessing: a font preload made no difference, so I reverted it; skipping the view transition
  on first load was a real fix. The remaining gap is architectural (client rendering), so it is
  documented and reported in CI, not hidden.
- **Flaky tests have causes.** A test waiting for animations hung on infinite ones; a language
  test raced a lazy import. Both were fixed at the cause, not with retries.
- **Platform-specific failures.** WebKit crashed under Playwright on Windows but passed on
  Linux, which is what CI runs. I verified in the same Docker image CI uses before concluding
  it was the platform.

## What I would do differently at scale

- **Rendering:** prerender or use a framework with static generation once SEO or first-paint
  matters across many pages.
- **State:** server state (multiplayer, accounts) would go in TanStack Query or a sync engine,
  keeping Zustand for local UI state only.
- **Design system:** publish it as a versioned package in a monorepo (pnpm workspaces,
  Turborepo), with Chromatic for visual review of components.
- **Testing:** run the full browser matrix nightly and only Chromium on PRs, to keep feedback
  fast as the suite grows; track flaky tests explicitly.
- **Observability:** send Web Vitals and errors to a real backend (Sentry, an analytics
  pipeline) instead of the optional beacon, and alert on regressions.
- **Teams:** CODEOWNERS per feature folder, the boundaries rule as the contract between teams,
  and ADRs as the place where cross-team decisions are argued and recorded.
- **Feature flags** for gradual rollouts, especially with an offline-first service worker where
  a bad deploy lingers.
