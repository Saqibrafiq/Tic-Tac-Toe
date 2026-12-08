import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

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
  });

  installMatchMedia();

  beforeEach(() => {
    installMatchMedia();
    localStorage.clear();
    document.documentElement.className = '';
  });

  afterEach(() => {
    cleanup();
  });
}
