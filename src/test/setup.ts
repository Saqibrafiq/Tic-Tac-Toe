import '@testing-library/jest-dom/vitest';

import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

import { initI18n } from '@/app/i18n/i18n';
import { DEFAULT_PREFERENCES, usePreferences } from '@/shared/preferences/preferences';

import { installMatchMedia } from './matchMedia';

/*
 * jsdom lacks a few browser APIs that Radix primitives and our theme code rely on.
 * Minimal stand-ins are installed once; matchMedia is reset before every test.
 * Files that opt into `@vitest-environment node` skip all of this.
 */
const hasDom = typeof window !== 'undefined';

if (hasDom) {
  /** A Web Animations API animation that is already finished. */
  class AnimationStub {
    finished = Promise.resolve(this);
    ready = Promise.resolve(this);
    playState = 'finished';
    currentTime = 0;
    startTime: number | null = null;
    playbackRate = 1;
    effect = null;
    onfinish = null;
    oncancel = null;
    cancel() {
      // Nothing is running.
    }
    commitStyles() {
      // Styles are not computed in jsdom.
    }
    finish() {
      // Already finished.
    }
    pause() {
      // Already finished.
    }
    play() {
      // Already finished.
    }
    updatePlaybackRate() {
      // Already finished.
    }
  }

  class KeyframeEffectStub {
    readonly target: Element | null;
    constructor(target: Element | null) {
      this.target = target;
    }
  }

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
  // The router restores scroll positions; jsdom has no layout to scroll.
  window.scrollTo = () => undefined;
  // Pages load lazily; their first import is slow under coverage instrumentation.
  configure({ asyncUtilTimeout: 5000 });
  Object.assign(Element.prototype, {
    hasPointerCapture: () => false,
    setPointerCapture: () => undefined,
    releasePointerCapture: () => undefined,
    scrollIntoView: () => undefined,
    // Web Animations API (used by Motion): an animation that finishes at once.
    animate: () => new AnimationStub(),
  });
  Object.assign(globalThis, { Animation: AnimationStub, KeyframeEffect: KeyframeEffectStub });

  installMatchMedia();
  await initI18n();

  beforeEach(() => {
    installMatchMedia();
    localStorage.clear();
    // The preferences store is a module singleton: reset it like storage.
    usePreferences.setState(DEFAULT_PREFERENCES);
    document.documentElement.className = '';
  });

  afterEach(() => {
    cleanup();
  });
}
