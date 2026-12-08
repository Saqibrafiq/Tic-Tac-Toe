# 0006. Design tokens as the only source of visual values

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

The UI has two themes (light, dark) and two player colours that must stay
readable for everyone. Hard-coded colours and sizes scattered across components
drift, break dark mode, and quietly fail contrast requirements.

## Decision

- **Semantic colour tokens** (`bg`, `surface`, `surface-muted`, `border`,
  `border-strong`, `text`, `muted`, `accent`, `player-x`, `player-o`, `success`,
  `danger`, `ring`, …) are CSS variables set per theme in
  `src/app/styles/tokens.css` and exposed to Tailwind with `@theme inline`.
- **Tailwind's default palette is removed** (`--color-*: initial`), so
  `bg-red-500` does not exist: components can only use semantic tokens.
- **Other scales are tokens too:** radius, layered shadows (`soft`,
  `elevated`), typography (Geist and Geist Mono, self-hosted), a display size,
  motion durations and easings, and a 44px touch-target size (`size-touch`).
- **Contrast is tested.** `tokens.test.ts` parses the token file and checks
  WCAG 2.2 AA for every text/background pair in both themes (4.5:1 for text,
  3:1 for borders and focus rings). Raw values are hex so the test can compute
  ratios.
- **Theme selection** (light / dark / system) is stored in `localStorage`. An
  inline script in `index.html` applies the `dark` class before first paint, so
  there is no flash of the wrong theme. A test checks that the script and the
  TypeScript store use the same storage key.
- **Reduced motion:** a global `prefers-reduced-motion` rule shortens CSS
  animations and transitions; Motion (Phase 4) will use
  `MotionConfig reducedMotion="user"`.

## Consequences

- Changing the brand or a player colour is a one-line token change, and CI
  fails if it breaks contrast. This already happened once: the first light-mode
  rose for O (`#e11d48`) measured 4.27:1 on muted surfaces, so it was darkened
  to `#be123c`.
- Designers and developers share one vocabulary (the token names), visible in
  Storybook with a light/dark toolbar.
- Opacity modifiers on tokens (`bg-player-x/10`) still work because tokens are
  plain colours.
- The inline theme script duplicates a few lines of logic outside React; the
  storage-key test keeps it honest.
