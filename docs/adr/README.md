# Architecture decision records

Each ADR records one significant decision: the context, the options considered,
what was chosen and what it costs. ADRs are immutable once accepted; a later
decision supersedes an earlier one with a new ADR.

New ADR: copy [`template.md`](template.md) to `NNNN-short-title.md`.

| #                                                      | Decision                                         | Status   |
| ------------------------------------------------------ | ------------------------------------------------ | -------- |
| [0001](0001-vite-spa-over-nextjs.md)                   | Vite single-page app instead of Next.js          | Accepted |
| [0002](0002-pnpm.md)                                   | pnpm as the package manager                      | Accepted |
| [0003](0003-git-hooks-and-conventional-commits.md)     | Git hooks and Conventional Commits               | Accepted |
| [0004](0004-pure-domain-engine.md)                     | Pure game rules, separate from the UI            | Accepted |
| [0005](0005-tailwind-v4-and-owned-radix-components.md) | Tailwind v4 and owned Radix components           | Accepted |
| [0006](0006-design-tokens.md)                          | Design tokens as the only visual values          | Accepted |
| [0007](0007-zustand-store-over-the-engine.md)          | Zustand store as a thin engine adapter           | Accepted |
| [0008](0008-bundle-budgets.md)                         | Separate initial and lazy JS budgets             | Accepted |
| [0009](0009-ai-in-a-web-worker.md)                     | The AI runs in a Web Worker via Comlink          | Accepted |
| [0010](0010-visualising-the-search-tree.md)            | Visualising large search trees                   | Accepted |
| [0011](0011-tanstack-router.md)                        | TanStack Router with lazy, code-defined routes   | Accepted |
| [0012](0012-i18n.md)                                   | i18next with typed keys and lazy locales         | Accepted |
| [0013](0013-pwa-strategy.md)                           | PWA: precache everything, update on request      | Accepted |
| [0014](0014-end-to-end-and-quality-gates.md)           | End-to-end tests and quality gates               | Accepted |
| [0015](0015-releases-and-published-docs.md)            | Releases with release-please, Storybook on Pages | Accepted |
