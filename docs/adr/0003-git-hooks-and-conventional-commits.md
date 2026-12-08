# 0003. Git hooks and Conventional Commits

- **Status:** Accepted
- **Date:** 2026-12-09

## Context

The commit history and pull requests are part of what readers of this repo
evaluate. Releases and the changelog should be generated, not written by hand.
Feedback on formatting, lint errors and broken tests should arrive before CI,
but local checks must stay fast enough that nobody is tempted to skip them.

## Options considered

1. **CI only** — simplest, but feedback arrives minutes later and the history
   fills with "fix lint" commits.
2. **Husky + lint-staged + commitlint** — widely used; hooks live in the repo and
   are installed by `pnpm install`; lint-staged only touches staged files, so
   pre-commit stays fast.
3. **lefthook** — fast single binary with parallel hooks. A good option, but
   Husky is the most familiar to reviewers and the hook workload here is small.

For commit messages: free-form messages versus **Conventional Commits**. The
latter make history scannable (`feat`, `fix`, `chore`, ...) and let
release-please compute the next semantic version and changelog.

## Decision

- **Husky** installs three hooks:
  - `pre-commit` → **lint-staged**: ESLint `--fix` and Prettier on staged files.
  - `commit-msg` → **commitlint** with `@commitlint/config-conventional`.
  - `pre-push` → typecheck and unit tests, so broken code rarely reaches CI.
- **Conventional Commits** for every commit and every PR title. PRs are
  squash-merged, so the PR title becomes the commit on `main` that
  release-please reads.

## Consequences

- History on `main` is one meaningful, typed commit per PR, which drives
  automated versioning and the changelog.
- Hooks are a convenience, not a guarantee: they can be bypassed with
  `--no-verify`. CI runs the same checks and is the real gate.
- Commits take slightly longer (lint-staged on staged files only, typically
  under a few seconds).
