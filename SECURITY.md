# Security policy

## Supported versions

Only the latest release on `main` (deployed to production) receives fixes. The
`v1.0.0-legacy` tag is archived and not supported.

## Reporting a vulnerability

Please report vulnerabilities **privately** through
[GitHub security advisories](https://github.com/Saqibrafiq/Tic-Tac-Toe/security/advisories/new).
Do not open a public issue.

Include what you found, how to reproduce it, and the impact you expect. Confirmed
issues are fixed in a patch release and credited in the release notes unless you
prefer otherwise.

## What is in scope

This is a static, client-side app with no backend or accounts. Relevant issues
include XSS, unsafe handling of persisted `localStorage` data, supply-chain
problems in dependencies, and service-worker caching issues.

## How the project reduces risk

- Dependencies are updated weekly by Renovate, with a minimum release age before
  adoption.
- CI runs `pnpm audit --prod` on every pull request.
- CodeQL scans the code (added in a later phase).
- Persisted state is validated with a schema before use.
