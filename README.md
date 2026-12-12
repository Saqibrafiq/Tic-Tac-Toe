# Tic-Tac-Toe Lab

[![CI](https://github.com/Saqibrafiq/Tic-Tac-Toe/actions/workflows/ci.yml/badge.svg)](https://github.com/Saqibrafiq/Tic-Tac-Toe/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A tic-tac-toe game rebuilt as a showcase of frontend engineering: a pure,
fully tested game engine, a minimax AI running in a Web Worker with a live
search-tree view, and an accessible, animated UI on a custom design system.

**Live demo:** https://tic-tac-toe-lab-black.vercel.app

> **Work in progress.** The rewrite is happening in phases, each as a reviewed
> pull request. The original 2021 vanilla-JS version is preserved under the
> [`v1.0.0-legacy`](https://github.com/Saqibrafiq/Tic-Tac-Toe/tree/v1.0.0-legacy) tag.

## Stack so far

React 19 with the React Compiler · TypeScript (strict) · Vite · Tailwind CSS v4
with design tokens · Radix UI + CVA (owned components) · Storybook with
interaction and axe tests · Vitest + Testing Library · fast-check · Playwright with
axe and visual snapshots · Lighthouse CI · CodeQL · ESLint with
enforced architecture boundaries · Prettier · Husky, lint-staged and commitlint ·
knip · size-limit · GitHub Actions · Renovate.

## Getting started

```sh
nvm use        # Node version from .nvmrc
pnpm install
pnpm dev
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for all scripts and the workflow, and
[docs/adr](docs/adr/README.md) for the decisions behind the setup.

## License

[MIT](LICENSE)
