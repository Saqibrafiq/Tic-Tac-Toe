# 0008. Bundle budgets: initial and lazy JavaScript

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

Phase 1 set one budget of 80 kB gzip for all JavaScript, measured against a placeholder page. The
real game UI adds the libraries the brief requires: Radix (tooltip, radio group, floating-ui),
i18next, Zustand, Zod, Motion and canvas-confetti. Measured alone (minified + gzip): Radix parts
≈ 25 kB, i18next + react-i18next ≈ 18 kB, tailwind-merge ≈ 9 kB, `zod/mini` ≈ 6 kB, on top of
React DOM ≈ 60 kB. One budget over every chunk also penalises code that is correctly split and only
loaded later.

## Options considered

1. **Keep 80 kB for everything.** Would force dropping required libraries.
2. **Raise one global limit.** Hides whether weight lands on the critical path.
3. **Separate budgets for the entry chunk and for lazy chunks.** Measures what blocks first render.

## Decision

Two JavaScript budgets in `.size-limit.json`: **initial ≤ 150 kB** (entry chunk + runtime) and
**lazy ≤ 65 kB** (everything loaded on demand), plus CSS ≤ 15 kB. Weight was cut before setting them:
`zod/mini` instead of classic Zod, Motion's `m` components with features loaded through `LazyMotion`
(only on first animation), the WAAPI-based `useAnimate` from `motion/react-mini`, and confetti loaded
on the first win.

## Consequences

- New dependencies on the critical path must fit the initial budget or be loaded lazily.
- Full `motion.*` components are a runtime error (`LazyMotion strict`), so the cost cannot creep back.
- Budgets are revisited when the AI worker (Phase 5) and PWA (later phases) land.
