# 0005. Tailwind CSS v4 and owned components on Radix primitives

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

The app needs a small but complete design system (buttons, dialogs, menus,
selects, sliders, tabs, toasts, …) that is accessible by default, themeable
(light/dark), and cheap to change. Accessible interactive widgets (focus traps,
roving focus, typeahead, ARIA wiring, portals) are hard to build correctly from
scratch.

## Options considered

1. **A component library (MUI, Chakra, Mantine)** — fast to start, but styling
   fights the library's own theme system, upgrades are out of our control, and
   bundles carry components we do not use.
2. **Build every widget from scratch** — full control, but re-implementing
   menus, selects and dialogs accessibly is weeks of work with real risk.
3. **Headless primitives + our own styling (shadcn/ui approach)** — Radix UI
   provides behaviour and accessibility; we own the markup and styles in the
   repo. Tailwind CSS v4 styles them with design tokens.

For styling: CSS Modules / vanilla-extract versus **Tailwind CSS v4**. Tailwind
v4 is CSS-first (`@theme` in CSS, no JS config), so design tokens are plain CSS
variables, and the Vite plugin keeps builds fast.

## Decision

- **Radix UI primitives** (the unified `radix-ui` package) for behaviour, wrapped
  in components we own under `src/shared/ui`, following shadcn/ui patterns but
  written by hand to match our tokens and rules.
- **Tailwind CSS v4** with tokens defined in `src/app/styles/tokens.css`
  (see [ADR 0006](0006-design-tokens.md)).
- **CVA** for variants, `cn()` (`clsx` + `tailwind-merge` configured with our
  custom token names) for class composition.
- Components take React 19 `ref` as a prop (no `forwardRef`) and add a
  `data-slot` attribute for styling hooks.
- **No built-in English strings.** Accessible names that a component needs
  (dialog close button, slider thumb, segmented control group) are required
  props, so i18n can supply them and TypeScript enforces they exist.

## Consequences

- Accessibility behaviour comes from a well-tested library; our tests focus on
  our contract (names, variants, states). Each component also has a story that
  runs in Chromium with an axe check that fails on any violation.
- We own the code, so changes do not wait on upstream, but upgrades of Radix are
  our responsibility (Renovate groups them).
- Unused components are tree-shaken; only what the app imports ships.
- jsdom cannot faithfully run some Radix keyboard behaviour (roving focus). Those
  interactions are tested in the real-browser story tests instead.
