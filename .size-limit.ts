import { readdirSync, readFileSync } from 'node:fs';

import type { SizeLimitConfig } from 'size-limit';

/**
 * Bundle budgets (ADR 0008). The first-load JavaScript is the entry script plus every chunk that
 * index.html preloads, read from the build output, so shared chunks that the entry imports
 * statically are counted wherever the bundler puts them. Everything else loads on demand.
 */
const DIST = 'dist';
const ASSETS = `${DIST}/assets`;

function readIndexHtml() {
  try {
    return readFileSync(`${DIST}/index.html`, 'utf8');
  } catch {
    throw new Error('size-limit: run `pnpm build` first (dist/index.html not found).');
  }
}

const html = readIndexHtml();
const firstLoad = [
  ...html.matchAll(/<script[^>]+src="\/(assets\/[^"]+\.js)"/g),
  ...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="\/(assets\/[^"]+\.js)"/g),
].map(([, path]) => `${DIST}/${String(path)}`);

const lazy = readdirSync(ASSETS)
  .filter((file) => file.endsWith('.js'))
  .map((file) => `${ASSETS}/${file}`)
  .filter((file) => !firstLoad.includes(file));

export default [
  { name: 'First-load JS (gzip)', path: firstLoad, limit: '160 kB', gzip: true },
  { name: 'Lazy JS (gzip)', path: lazy, limit: '185 kB', gzip: true },
  { name: 'CSS (gzip)', path: `${ASSETS}/*.css`, limit: '15 kB', gzip: true },
] satisfies SizeLimitConfig;
