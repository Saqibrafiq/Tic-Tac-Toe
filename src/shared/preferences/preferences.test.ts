import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { setMediaFeature } from '@/test/matchMedia';

import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  restorePreferences,
  usePreferences,
} from './preferences';
import { useReducedMotion } from './useReducedMotion';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

describe('preferences', () => {
  it('starts with sound off and motion following the system', () => {
    expect(usePreferences.getState()).toMatchObject(DEFAULT_PREFERENCES);
  });

  it('persists changes', () => {
    usePreferences.getState().setSound(true);
    usePreferences.getState().setMotion('reduce');
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    expect(JSON.parse(raw ?? '{}')).toEqual({
      state: { sound: true, motion: 'reduce' },
      version: 1,
    });
  });

  it.each([
    ['nothing', undefined],
    ['an unknown motion value', { sound: true, motion: 'fast' }],
    ['a non-boolean sound value', { sound: 'yes', motion: 'full' }],
  ])('falls back to the defaults when storage holds %s', (_label, raw) => {
    expect(restorePreferences(raw)).toEqual(DEFAULT_PREFERENCES);
  });

  it('restores valid stored preferences', () => {
    expect(restorePreferences({ sound: true, motion: 'full' })).toEqual({
      sound: true,
      motion: 'full',
    });
  });

  it('rehydrates from storage', async () => {
    localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ state: { sound: true, motion: 'full' }, version: 1 }),
    );
    await usePreferences.persist.rehydrate();
    expect(usePreferences.getState()).toMatchObject({ sound: true, motion: 'full' });
  });
});

describe('useReducedMotion', () => {
  it('follows the OS setting by default', () => {
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
    act(() => {
      setMediaFeature(REDUCED_MOTION_QUERY, true);
    });
    expect(result.current).toBe(true);
  });

  it('lets the user override the OS setting either way', () => {
    setMediaFeature(REDUCED_MOTION_QUERY, true);
    const { result } = renderHook(() => useReducedMotion());
    act(() => {
      usePreferences.getState().setMotion('full');
    });
    expect(result.current).toBe(false);
    act(() => {
      usePreferences.getState().setMotion('reduce');
    });
    expect(result.current).toBe(true);
  });
});
