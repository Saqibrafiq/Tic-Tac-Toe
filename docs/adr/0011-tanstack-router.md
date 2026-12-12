# 0011. TanStack Router with code-defined, lazy routes

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The app grows from one screen to five pages: home, play, AI Insight, stats and settings. It also
needs a not-found page. The Insight page keeps its position in the URL (`/insight?moves=402`), so
a position can be shared and the back button works. Most of the code belongs to individual pages,
and the first-load budget (ADR 0008) only holds if pages load on demand. Every route also needs
an error boundary, and page changes must work for keyboard and screen-reader users.

## Options considered

1. **React Router.** Mature and widely known. Its type safety for links and search params is
   weaker, and its data-router features target server rendering, which this SPA does not use.
2. **TanStack Router, file-based routes.** Fully typed. Needs a code-generation plugin and a
   generated route tree in the repo, which is a lot of machinery for six routes.
3. **TanStack Router, code-defined routes.** The same typing, with all routes in one readable
   file (`src/app/router.ts`) and every lazy boundary visible there.
4. **No router (state-based views).** Smallest, but no deep links, back button or shareable
   positions.

## Decision

TanStack Router with routes defined in code. Every page except home is a lazy chunk, loaded with
`lazyRouteComponent` and preloaded when its link is hovered or focused. The router's search
validation turns the Insight URL into a legal position, and anything invalid becomes the empty
board. Search values stay plain strings, because the default parser turned `?moves=042` into the
number 42. Pages live in features and stay unaware of the router: links and route data reach them
as props and slots from `src/app/routes`.

Around the routes:

- Route errors render a fallback inside the layout. An app-level `react-error-boundary` catches
  anything outside the routes.
- Page changes use the View Transitions API (`defaultViewTransition`), with no JavaScript
  animation library. They respect reduced motion.
- After a page change, focus moves to `<main>`.

## Consequences

- `Link` targets and search params are type-checked against the route tree.
- The router (~20 kB gzip) is on the critical path. Moving pages out of the first load more than
  pays for it: the first load fell from 165 kB to 147.5 kB.
- Feature pages can be tested without a router. Route wiring is tested through the whole app with
  memory history (`src/app/test/renderApp.tsx`).
- Browsers without View Transitions switch pages without animation.
