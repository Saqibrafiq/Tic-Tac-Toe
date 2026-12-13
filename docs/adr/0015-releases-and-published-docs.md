# 0015. Releases with release-please, Storybook on GitHub Pages

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Version 2.0.0 marks the finished rewrite. Later changes need versions, a changelog and GitHub
Releases without hand-editing, and the design system needs a public Storybook to link from the
README.

Two facts shape the release setup. First, release-please writes changelogs from the Conventional
Commits on `main`, and `main` is squash-merged, so each pull request's title becomes its commit.
Four earlier pull requests (#7 to #10) were merged with branch-style titles such as
"Feat/app shell", which release-please cannot read. Second, the app's service worker answers
every navigation on its origin with `index.html`.

## Options considered

1. **Let release-please write 2.0.0 from the whole history.** No manual step, but the changelog
   would leave out the four pull requests above: the AI, AI Insight, the app shell and the
   end-to-end tests.
2. **Write the 2.0.0 entry by hand, then hand over to release-please.** The first entry is
   complete; every later one is automated. A CI check keeps pull request titles Conventional so
   the gap cannot reopen.
3. **Storybook inside the Vercel deployment** (for example under `/storybook`). One host, but
   the app's service worker would serve `index.html` for Storybook's pages unless excluded, and
   every deploy would also build Storybook.
4. **Storybook on GitHub Pages.** A separate origin, so no interaction with the service worker;
   deployed from `main` by its own workflow.

## Decision

- **Releases (option 2):** `CHANGELOG.md` starts with a curated 2.0.0 entry, and the `v2.0.0`
  tag and GitHub Release are created by hand. release-please is configured with
  `bootstrap-sha` at the last commit before this decision, so it never rewrites 2.0.0, and from
  then on keeps a release PR open with the next version and changelog. Merging that PR tags
  and publishes the release.
- **Pull request titles** must be Conventional Commits; the `PR title` workflow checks them.
- **Storybook (option 4)** is built and deployed to GitHub Pages on every push to `main`.

## Consequences

- Releases need no hand-editing after 2.0.0, and the changelog lists user-facing changes
  (features, fixes, performance); tooling and test changes stay in the Git history.
- A wrong pull request title fails a check before merge instead of losing a changelog entry
  after it.
- GitHub Pages must be enabled with "GitHub Actions" as its source, and Actions must be allowed
  to create pull requests, for release-please to open its release PR.
