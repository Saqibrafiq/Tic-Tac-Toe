# 0004. Keep the game rules pure and separate from the UI

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

The 2021 version kept game state in DOM element ids, so rules, rendering and
state were tangled together and nothing could be tested without a browser. The
rewrite has several consumers of the same rules:

- the UI (through a store),
- the AI, which explores thousands of positions inside a Web Worker,
- the AI Insight view, which renders those positions,
- possibly a multiplayer server later (Phase 10), which must validate moves
  exactly as the client does.

## Options considered

1. **Rules inside React components or the store** — least code up front, but
   every consumer above would need React or the store, and tests would need a
   DOM.
2. **A class-based engine with mutable state** — familiar, but mutation makes
   undo/redo, time travel and React change detection error-prone, and the AI
   would need to copy or roll back state while searching.
3. **A pure, immutable engine in plain TypeScript** — functions from state to
   new state, with no framework or browser dependencies.

## Decision

`src/domain/game` is a pure TypeScript module:

- **Minimal source of truth:** a `GameState` stores the first player, the move
  list and a cursor. `board` and `status` are derived from the applied moves on
  every transition, so they can never disagree with the history.
- **Undo/redo/time travel** only move the cursor. Playing after an undo
  truncates the redo stack. `replay(moves)` rebuilds any game and validates each
  move.
- **`GameStatus` is a discriminated union** (`in-progress` with `turn`, `won`
  with `winner` and `line`, `draw`), so impossible combinations such as "won but
  still has a turn" cannot be represented.
- **Illegal moves throw `InvalidMoveError`** with a machine-readable `reason`
  (`out-of-range`, `occupied`, `game-over`). Adapters catch it and turn it into
  feedback (for example the shake animation) instead of the engine returning
  error-or-state unions everywhere.
- **`gameReducer`** is the single entry point for transitions, with an
  exhaustive `switch` and a `never` check.
- **Enforced purity:** ESLint boundaries forbid imports from outside `domain`
  (including npm packages) and browser globals such as `window` or
  `localStorage`.

## Consequences

- The engine is tested without a DOM: example-based tests for every rule and
  **fast-check** properties for invariants (mark counts, no moves after the end,
  deterministic replay, undo/redo round-trips). Coverage is held at 100% in CI.
- The store (Phase 4), the AI worker (Phase 5) and a server (Phase 10) reuse the
  same code, so rules cannot drift between them.
- Deriving the board on undo/jump replays up to 9 moves. This is negligible here;
  a larger game would cache boards per cursor instead.
- Throwing on illegal moves means adapters must catch. This is a deliberate
  trade-off: illegal moves are programming or input errors, not a normal path.
