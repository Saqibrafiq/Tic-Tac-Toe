# 0013. PWA: precache everything, update on request

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

The game, the AI and AI Insight all run in the browser with no server, so the whole app can work
offline. It should be installable, with proper icons and a manifest. Updates must never reload
the page in the middle of a game.

## Options considered

1. **Hand-written service worker.** Full control, but precache manifests, cache versioning and
   clean-up are easy to get wrong.
2. **vite-plugin-pwa with Workbox `generateSW`.** Generates the precache list from the build
   output, hashes included, and integrates with Vite.
3. **vite-plugin-pwa with `injectManifest`.** Needed only for custom fetch logic, such as
   network-first APIs. This app has no API.

On updates:

- **Auto-update** (`skipWaiting`) applies new versions immediately, which can swap code under a
  running game.
- **Prompt** waits for the person to choose.

## Decision

vite-plugin-pwa in `generateSW` mode, as follows:

- **Precaching:** every built file is precached: JS chunks (including the AI worker and the
  German and French messages), CSS, fonts and icons. All routes fall back to `index.html`.
- **Updates:** `registerType: 'prompt'`. When a new version is ready, a toast offers "Update". The
  first install says the app now works offline. Registration loads after the app, outside the
  first-load bundle.
- **Icons:** generated at build time from one SVG (`public/logo.svg`) by
  `@vite-pwa/assets-generator`. This covers the favicon, the Apple touch icon, 192 and 512 px icons
  and a maskable icon. No PNGs are committed.
- **Install:** the Chromium `beforeinstallprompt` event is captured at startup, and installation
  is offered on the Settings page. Browsers without that event have their own install menu, so
  nothing is shown there.
- **Hosting:** `vercel.json` serves `index.html` for every path. Hashed assets are cached for a
  year; `sw.js` is never cached, so updates are found.

## Consequences

- After the first visit, the app works fully offline, AI included.
- The first visit downloads about 1 MB of precache in the background, after the page is
  interactive.
- A deploy reaches people only after they accept the update toast or reopen the app. A stale
  lazy chunk would show the route error page, which offers a reload.
- Phase 8 adds an offline end-to-end test.
