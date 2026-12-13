# Contributing

Thanks for taking a look. This project is a portfolio piece, so the workflow is
deliberately the same as on a professional team.

## Prerequisites

- **Node** — the version in [`.nvmrc`](.nvmrc) (current LTS). With nvm or fnm:
  `nvm use` / `fnm use`.
- **pnpm** — the version in `package.json` → `packageManager`. Install it with
  the [standalone installer](https://pnpm.io/installation) or with Corepack
  (`npm i -g corepack@latest && corepack enable`; Node 25+ no longer bundles
  Corepack).

```sh
pnpm install   # also installs the Git hooks
pnpm dev       # http://localhost:5173
```

## Scripts

| Script                      | What it does                                                                 |
| --------------------------- | ---------------------------------------------------------------------------- |
| `pnpm dev`                  | Start the Vite dev server                                                    |
| `pnpm build`                | Typecheck, then build for production into `dist/`                            |
| `pnpm preview`              | Serve the production build locally                                           |
| `pnpm lint`                 | ESLint (including architecture boundaries) and Prettier check                |
| `pnpm lint:fix`             | Fix what ESLint and Prettier can fix automatically                           |
| `pnpm typecheck`            | `tsc -b` across app and tooling projects                                     |
| `pnpm test`                 | Vitest in watch mode                                                         |
| `pnpm test:ci`              | Unit tests (jsdom) once, with coverage thresholds (domain 100%, overall 90%) |
| `pnpm test:storybook`       | Every story as a test in Chromium: render, `play()` interactions, axe        |
| `pnpm storybook`            | Storybook dev server on http://localhost:6006                                |
| `pnpm build-storybook`      | Static Storybook build into `storybook-static/`                              |
| `pnpm knip`                 | Find unused files, exports and dependencies                                  |
| `pnpm size`                 | Check the production bundle against the size budget                          |
| `pnpm e2e`                  | Playwright on the production build (run `pnpm build` first), every browser   |
| `pnpm e2e:ui`               | The same in Playwright's UI mode, to watch and debug tests                   |
| `pnpm e2e:update-snapshots` | Regenerate the visual baselines in the Playwright Linux image (Docker)       |
| `pnpm lighthouse`           | Lighthouse CI on the production build, desktop then mobile                   |
| `pnpm readme-screenshots`   | Regenerate the README images in `docs/images` (after `pnpm build`)           |

The first `pnpm test:storybook` needs a browser: `pnpm exec playwright install chromium`. For
`pnpm e2e`, install all three: `pnpm exec playwright install chromium firefox webkit`. Run one
browser with `--project=chromium`, and only the accessibility checks with `--grep @a11y`. The
visual tests only run on Linux; WebKit on Windows can crash under Playwright, so use the Linux
image for it (see [ADR 0014](docs/adr/0014-end-to-end-and-quality-gates.md)).

## Workflow

1. **Issue first.** Every change starts from a GitHub issue.
2. **Branch** from `main` as `type/short-name`, for example `feat/move-history`
   or `chore/ci-cache`.
3. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/).
   Keep commits small and focused; commitlint checks every message.
4. **Open a PR** using the template. The PR title must also be a Conventional
   Commit, because PRs are squash-merged and the title becomes the commit on
   `main` (and the changelog entry). The `PR title` check enforces this.
5. **CI must be green** before merging. `main` is protected.

Before opening a PR, run:

```sh
pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build
```

## Releases

Releases are automated with [release-please](https://github.com/googleapis/release-please)
([ADR 0015](docs/adr/0015-releases-and-published-docs.md)). After each merge to `main`, it
updates a release PR with the next version, worked out from the Conventional Commits (`fix` →
patch, `feat` → minor, `!` or `BREAKING CHANGE` → major), and the new `CHANGELOG.md`
entry. Merging that PR tags the release and publishes it on GitHub. Vercel deploys `main`, and
Storybook is published to GitHub Pages on every push to `main`.

## Git hooks

Installed automatically by `pnpm install` (Husky):

| Hook         | Runs                                           |
| ------------ | ---------------------------------------------- |
| `pre-commit` | lint-staged: ESLint + Prettier on staged files |
| `commit-msg` | commitlint                                     |
| `pre-push`   | typecheck + unit tests                         |

## Architecture rules

`src/` is split into layers, and ESLint (`eslint-plugin-boundaries`) fails the
build when an import crosses a boundary:

- `domain` is pure TypeScript: it imports only `domain` and no npm packages or
  browser APIs.
- `shared` imports only `shared`.
- `features/<name>` may import `domain`, `shared` and its own feature, never
  another feature.
- `app` composes everything.

Significant technical decisions are recorded as ADRs in
[`docs/adr`](docs/adr/README.md). If your change makes one, add an ADR.

## Pinned versions

Dependencies track the latest stable releases, with these exceptions:

| Package      | Pinned to | Why                                                                                                                 | Remove when                                             |
| ------------ | --------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `typescript` | `~6.0`    | `typescript-eslint` (type-aware lint rules) supports TypeScript `<6.1`. TypeScript 7 (native) is not yet supported. | `typescript-eslint` adds TypeScript 7 to its peer range |

Peer-range overrides live in `pnpm-workspace.yaml`, each with a comment saying
when to remove it.
