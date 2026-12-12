#!/usr/bin/env sh
# Regenerates the visual baselines in e2e/__screenshots__ inside the Playwright Linux image, the
# same environment the CI `visual` job runs in, so the screenshots match pixel for pixel.
# Keep the image tag in step with @playwright/test in package.json and .github/workflows/ci.yml.
set -eu

IMAGE=mcr.microsoft.com/playwright:v1.66.0-noble
# Git Bash on Windows: hand Docker a Windows path and stop MSYS rewriting the volume argument.
WORKDIR=$(pwd -W 2>/dev/null || pwd)
export MSYS_NO_PATHCONV=1
PNPM_VERSION=$(node -p "require('./package.json').packageManager.split('@')[1]")

docker run --rm --ipc=host \
  -v "$WORKDIR":/work -v /work/node_modules -w /work \
  "$IMAGE" \
  sh -c "npm install --global pnpm@$PNPM_VERSION \
    && pnpm install --frozen-lockfile \
    && pnpm build \
    && pnpm exec playwright test --project=visual --update-snapshots"
