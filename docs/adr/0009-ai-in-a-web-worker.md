# 0009. The AI runs in a Web Worker via Comlink

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The computer opponent searches the game tree with minimax. Tic-tac-toe is small, but a full
search from an empty board still visits hundreds of thousands of positions without pruning,
and Phase 6 will add building and sending a search tree for the AI Insight view. Work on the main
thread blocks input, animation and screen-reader announcements while it runs.

The search must also stay pure (`src/domain/ai`) so it is testable without a browser.

## Options considered

1. **Main thread.** Simplest. With alpha-beta the search is fast today, but tree building in
   Phase 6 would freeze the UI, and the design would have to change later.
2. **Web Worker with hand-written `postMessage`.** No dependency, but request IDs, error
   propagation and typing are all manual.
3. **Web Worker with Comlink.** About 1 kB. The worker exposes a typed object and the page calls
   it as if it were async, with errors propagated as rejected promises.

## Decision

The search is pure TypeScript in `src/domain/ai`: negamax with alpha-beta pruning, move ordering
(centre, corners, edges) and a transposition table keyed by position. `src/workers/ai.worker.ts`
exposes it through **Comlink**. The worker starts on the computer's first move and keeps its cache
for the session.

The game feature does not import the worker (layer rules forbid it). It defines a `ChooseAiMove`
function type and receives the worker-backed implementation from the app through context. When no
implementation is given (tests, Storybook), or if the worker fails, the move is computed on the main
thread from the same pure code.

A minimum "thinking" delay (450 ms) is applied in the UI, never inside the search.

## Measurements

From the empty board (`src/domain/ai/search.test.ts`):

| Search                               | Nodes visited |
| ------------------------------------ | ------------: |
| Plain minimax                        |       549,945 |
| Alpha-beta + ordering + cache (cold) |         2,158 |
| Same, cache already warm             |             9 |

Unbeatable is checked against every possible opponent line, with the AI moving first and second
(613 complete games): it never loses.

## Consequences

- Input and animation stay smooth whatever the search costs, which leaves room for Phase 6.
- Requests and answers must be serialisable: the game is sent as a move list and rebuilt (and
  validated) in the worker.
- An answer can arrive after the game changed (undo, new game). The store applies the computer's
  move only if the position is still the one it asked about.
