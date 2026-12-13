# Architecture

Tic-Tac-Toe Lab is a single-page React app ([ADR 0001](adr/0001-vite-spa-over-nextjs.md)). The
game is simple on purpose; the structure is what this document explains: where code lives, which
way dependencies point, how a move travels through the app, and how the AI runs off the main
thread.

## Layers

Source code is split into layers. ESLint (`eslint-plugin-boundaries`) enforces the arrows below:
an import in any other direction fails `pnpm lint` and CI.

```mermaid
flowchart TD
    app["<b>app</b><br/>composition root: router, shell, providers, i18n, PWA, styles"]
    features["<b>features</b><br/>game · ai-insight · stats · settings"]
    workers["<b>workers</b><br/>AI worker and its Comlink client"]
    shared["<b>shared</b><br/>design system (ui), preferences, theme, helpers"]
    domain["<b>domain</b><br/>pure TypeScript: game rules, minimax AI, search tree"]

    app --> features
    app --> workers
    app --> shared
    features --> shared
    features --> domain
    workers --> domain
    workers --> shared
```

| Layer      | May import                   | Holds                                                                                                                                                                                                        |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `domain`   | only `domain`                | The rules engine (`domain/game`) and the AI (`domain/ai`). No React, DOM, browser APIs or packages. 100% test coverage plus property-based tests ([ADR 0004](adr/0004-pure-domain-engine.md)).               |
| `shared`   | `shared`, packages           | The design system in `shared/ui` (Radix + CVA, tokens only, [ADR 0005](adr/0005-tailwind-v4-and-owned-radix-components.md), [0006](adr/0006-design-tokens.md)), persisted preferences, theme, `cn()`, sound. |
| `features` | `domain`, `shared`, packages | One folder per product area. A feature never imports another feature; the app wires them together.                                                                                                           |
| `workers`  | `domain`, `shared`, packages | `ai.worker.ts` exposes the AI service with Comlink; `aiClient.ts` is the main-thread side.                                                                                                                   |
| `app`      | everything                   | Router, page routes, layout shell, providers, i18n setup, PWA registration, global styles.                                                                                                                   |

## Folder structure

```text
src/
  app/            composition root
    routes/       one lazily loaded component per page, plus page-level providers
    shell/        header, navigation, menus, footer, focus management
    i18n/         i18next setup; English bundled, German and French loaded on demand
    pwa/          service-worker registration and the install prompt
    styles/       tokens.css (design tokens), globals.css
  domain/
    game/         types, board rules, engine (play, undo, redo, jump, replay), reducer, selectors
    ai/           minimax with alpha-beta, difficulty strategies, search-tree builder
  features/
    game/         board, marks, status, controls, history, score, the game store
    ai-insight/   search-tree view, analysis board, node details
    stats/        results, streaks, results by difficulty
    settings/     theme, motion, language, sound, install
  shared/
    ui/           Button, Card, Dialog, Sheet, DropdownMenu, Tabs, Toast, … with stories and tests
    preferences/  persisted, validated user preferences
    lib/ hooks/   theme, languages, motion constants, cn(), sound
  workers/        the AI worker and its client
e2e/              Playwright specs, page objects and visual baselines
docs/             this document and the ADRs
```

## A move, end to end

The game state is never edited in place. The store keeps the list of moves and a cursor; every
state, including after undo and redo, is the engine replaying that list
([ADR 0007](adr/0007-zustand-store-over-the-engine.md)).

```mermaid
sequenceDiagram
    actor Person
    participant Board as Board (features/game)
    participant Store as Game store (Zustand)
    participant Engine as Engine (domain/game)
    participant Storage as localStorage

    Person->>Board: click or Enter on a square
    Board->>Store: play(cell)
    Store->>Engine: gameReducer(state, { type: 'play', cell })
    Engine-->>Store: new immutable state, or InvalidMoveError
    Store->>Storage: persist moves, cursor and results (validated by Zod on load)
    Store-->>Board: selectors re-render only what changed
    Board-->>Person: mark drawn, status announced to screen readers
```

- **Undo, redo and history** move the cursor; the engine replays the moves up to it.
- **Invalid moves** (an occupied square, a finished game) throw a typed `InvalidMoveError` in
  the engine; the store turns it into a `rejected` event, and the board shakes gently instead of
  changing state.
- **Persistence:** the store saves through Zustand's `persist`. On load, the saved state is
  validated with Zod and replayed through the engine, so a corrupt or hand-edited save is
  discarded rather than crashing the app.

## The AI in a Web Worker

Searching a position must not block input or animation, so the AI runs in a Web Worker
([ADR 0009](adr/0009-ai-in-a-web-worker.md)). The worker starts on the first request; pages that
never use the computer never create it. One worker serves both the opponent and AI Insight.

```mermaid
sequenceDiagram
    participant Hook as useAiOpponent (features/game)
    participant Client as aiClient (main thread)
    participant Worker as ai.worker (Comlink)
    participant AI as domain/ai

    Hook->>Client: chooseMove({ moves, firstPlayer, difficulty, seed })
    Client->>Worker: postMessage (Comlink proxy)
    Worker->>AI: decideMove(request, cache)
    Note over AI: replays and validates the moves,<br/>then minimax with alpha-beta,<br/>reusing a cache of solved positions
    AI-->>Worker: { move, source, stats }
    Worker-->>Client: { move, source, stats, timeMs }
    Client-->>Hook: decision
    Hook->>Hook: play(move) on the game store after a short "thinking" delay
```

- **Requests are plain data** (the move list, not the state object), and the worker re-validates
  them with the same engine. The seed makes every answer reproducible in tests.
- **Difficulty** is a strategy over the same search: Easy plays randomly, Medium plays the best
  move 60% of the time, Unbeatable always does.
- **AI Insight** asks the same worker for `buildTree(position)`: the full search with every
  node's score, alpha-beta bounds and pruned branches. `d3-hierarchy` lays it out, and the view
  renders it as SVG with keyboard navigation, zoom and pan
  ([ADR 0010](adr/0010-visualising-the-search-tree.md)).

## Loading and performance

```mermaid
flowchart LR
    html["index.html<br/>inline theme script"] --> entry["entry chunk<br/>React, router, shell, English strings"]
    entry --> route["page chunk<br/>(Play, Insight, Stats or Settings)"]
    route --> providers["game providers<br/>store, Motion, tooltips"]
    route -. first AI request .-> worker["AI worker chunk"]
    entry -. after first paint .-> later["header menus, toasts,<br/>PWA registration"]
    entry -. when chosen .-> locales["German or French strings"]
```

- Each page is its own chunk ([ADR 0011](adr/0011-tanstack-router.md)); the game store, Motion
  and the AI load with the first page that needs them.
- Budgets are enforced in CI with size-limit: first-load JavaScript, lazy JavaScript and CSS,
  each with its own limit ([ADR 0008](adr/0008-bundle-budgets.md)).
- The service worker precaches every built file, so after the first visit the whole app,
  AI included, works offline. Updates wait until the person accepts them
  ([ADR 0013](adr/0013-pwa-strategy.md)).
- The theme is applied by an inline script before React mounts, so there is no flash of the wrong
  theme.

## Testing

```mermaid
flowchart BT
    unit["<b>Unit and property tests</b> (Vitest, fast-check)<br/>domain 100% · overall ~99% lines"]
    components["<b>Component tests</b> (Testing Library)<br/>and <b>stories as tests</b> (Storybook: render, interactions, axe)"]
    e2e["<b>End to end</b> (Playwright)<br/>5 browsers and devices · axe on every page · visual snapshots"]
    lighthouse["<b>Lighthouse CI</b><br/>performance, accessibility, best practices, SEO"]
    unit --> components --> e2e --> lighthouse
```

Most checks live at the bottom, where they are fast and precise; a few journeys at the top prove
the pieces work together in real browsers. Every layer runs on each pull request
([ADR 0014](adr/0014-end-to-end-and-quality-gates.md)).
