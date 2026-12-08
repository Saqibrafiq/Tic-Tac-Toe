import { describe, expect, it, vi } from 'vitest';

import { installMatchMedia, listenerCount, setMediaFeature } from '@/test/matchMedia';

import { createThemeStore, isThemePreference, resolveTheme, THEME_STORAGE_KEY } from './theme';

const DARK = '(prefers-color-scheme: dark)';

describe('isThemePreference / resolveTheme', () => {
  it('accepts only known preferences', () => {
    expect(isThemePreference('dark')).toBe(true);
    expect(isThemePreference('sepia')).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });

  it('follows the system only for "system"', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('createThemeStore', () => {
  it('defaults to the system theme', () => {
    installMatchMedia({ [DARK]: true });

    expect(createThemeStore().getSnapshot()).toEqual({ preference: 'system', resolved: 'dark' });
  });

  it('reads a stored preference and ignores invalid values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    expect(createThemeStore().getSnapshot().preference).toBe('light');

    localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    expect(createThemeStore().getSnapshot().preference).toBe('system');
  });

  it('falls back to system when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(createThemeStore().getSnapshot().preference).toBe('system');
  });

  it('setPreference persists, updates the document and notifies subscribers', () => {
    const store = createThemeStore();
    const listener = vi.fn();
    store.subscribe(listener);

    store.setPreference('dark');

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(listener).toHaveBeenCalledTimes(1);

    store.setPreference('dark');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('still applies the theme when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const store = createThemeStore();

    store.setPreference('dark');

    expect(store.getSnapshot().resolved).toBe('dark');
  });

  it('follows system changes while on "system", and only while subscribed', () => {
    const store = createThemeStore();
    const unsubscribe = store.subscribe(vi.fn());
    expect(listenerCount(DARK)).toBe(1);

    setMediaFeature(DARK, true);
    expect(store.getSnapshot().resolved).toBe('dark');

    store.setPreference('light');
    setMediaFeature(DARK, false);
    setMediaFeature(DARK, true);
    expect(store.getSnapshot().resolved).toBe('light');

    unsubscribe();
    expect(listenerCount(DARK)).toBe(0);
  });
});
