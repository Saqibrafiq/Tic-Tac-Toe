# 0001. Vite single-page app instead of Next.js

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

The app is a tic-tac-toe game with an AI opponent, a search-tree visualisation,
stats and settings. All state lives in the browser; there is no backend, no
user accounts and no content that changes per request. It must work offline as a
PWA and is hosted on Vercel.

Next.js is the default React framework and would be the expected choice on many
teams, so not using it needs a reason.

## Options considered

1. **Next.js (App Router)** — SSR, React Server Components, file routing,
   first-class on Vercel. But every interesting part of this app is client-side
   (game loop, Web Worker AI, animations, `localStorage`), so most components
   would be `'use client'`, and the server layer would add build complexity, a
   server/client boundary to reason about and a heavier runtime for no user
   benefit. Offline PWA support also fits less naturally with server rendering.
2. **Vite SPA** — static `dist/` output that any CDN can serve, a very fast dev
   server, a small config, and first-class support from Vitest and Storybook
   (both build on Vite, so one transform pipeline everywhere). SEO needs are
   limited to one landing page, which static meta tags in `index.html` cover.
3. **React Router framework mode / TanStack Start** — capable, but they bring
   the same server-side concerns as Next.js without a need for them here.

## Decision

Build a client-only single-page app with **Vite** (`@vitejs/plugin-react`) and
deploy the static output to Vercel. Routing is handled on the client by TanStack
Router (decided in a later ADR).

## Consequences

- One toolchain (Vite) for dev, build, unit tests and Storybook.
- The output is static files: cheap to host, easy to cache, simple to make
  offline-capable.
- No server rendering: the first paint waits for JavaScript. Mitigated with a
  small bundle (size-limit budget in CI), a static app shell in `index.html` and
  Lighthouse budgets.
- If the app ever needs server-side features (for example the online
  multiplayer in Phase 10), they go into a separate small service rather than
  turning this app into a full-stack framework.
