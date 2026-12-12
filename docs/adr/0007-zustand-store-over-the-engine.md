# 0007. Zustand store as a thin adapter over the engine

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The pure engine ([ADR 0004](0004-pure-domain-engine.md)) owns the rules and the move history. The UI
also needs state the engine should not know about: the score across games, the preferred first
player, the last event (for announcements and feedback animations) and persistence across reloads.
Several components read small slices of this state, so re-rendering everything on each move would be
wasteful, and stored data from `localStorage` cannot be trusted.

## Options considered

1. **`useReducer` + context.** No dependency. But every consumer re-renders on every change unless the
   state is split across many contexts, and persistence, versioning and validation are hand-written.
2. **Redux Toolkit.** Selectors and devtools, but much more machinery than one small feature needs.
3. **Zustand.** About 1 kB; selector subscriptions re-render only the components whose slice changed;
   the `persist` middleware handles storage, versions and custom merging.

## Decision

Use **Zustand** as a thin adapter: every game transition goes through the engine's `gameReducer`,
and the store adds only UI concerns (results, preferences, `lastEvent`). The store is created by a
factory and supplied through React context, so each test, story or future replay gets its own store.

Persistence stores only `firstPlayer`, the move list, the cursor, results and the preferred first
player. On load the data is validated with a **Zod** schema and the board is rebuilt by **replaying the
moves through the engine**, so a corrupted or tampered entry falls back to a new game instead of
producing an impossible board.

## Consequences

- The rules stay in one place; the store cannot create a position the engine would reject.
- Components subscribe to narrow selectors; `useShallow` is needed for derived objects (the score).
- Illegal moves never throw in the UI: the store turns `InvalidMoveError` into a `rejected` event that
  drives the shake animation and the screen-reader message.
- A storage format change needs a new `version` and a migration, or old data is discarded.
