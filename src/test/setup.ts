import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

import { initI18n } from '@/app/i18n/i18n';

import { installMatchMedia } from './matchMedia';

/*
 * jsdom lacks a few browser APIs that Radix primitives and our theme code rely on.
 * Minimal stand-ins are installed once; matchMedia is reset before every test.
 * Files that opt into `@vitest-environment node` skip all of this.
 */
const hasDom = typeof window !== 'undefined';

if (hasDom) {
  class ResizeObserverStub {
    observe() {
      // Layout never changes in jsdom.
    }
    unobserve() {
      // Nothing to release.
    }
    disconnect() {
      // Nothing to release.
    }
  }

  Object.assign(globalThis, { ResizeObserver: ResizeObserverStub });
  Object.assign(Element.prototype, {
    hasPointerCapture: () => false,
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
    scrollIntoView: () => undefined,
    // Web Animations API (used by motion/react-mini): an animation that finishes at once.
    animate: () => ({
      finished: Promise.resolve(),
      playState: 'finished',
      currentTime: 0,
      playbackRate: 1,
      startTime: null,
      effect: null,
      onfinish: null,
      cancel: () => undefined,
      commitStyles: () => undefined,
      finish: () => undefined,
      pause: () => undefined,
      play: () => undefined,
    }),
  });

  installMatchMedia();
  await initI18n();

  beforeEach(() => {
    installMatchMedia();
    localStorage.clear();
    document.documentElement.className = '';
  });

  afterEach(() => {
    cleanup();
  });
}
