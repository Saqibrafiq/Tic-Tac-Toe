/**
 * Theme preference (light / dark / system), persisted in localStorage.
 *
 * The first paint is handled by the inline script in index.html, which reads the same storage
 * key before React loads (no flash). This module keeps the DOM in sync afterwards and lets React
 * subscribe via `useSyncExternalStore`.
 */

/** Must match the key in the inline script in index.html (guarded by theme.test.ts). */
export const THEME_STORAGE_KEY = 'tttlab-theme';

const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeSnapshot {
  readonly preference: ThemePreference;
  readonly resolved: ResolvedTheme;
}

const DEFAULT_PREFERENCE: ThemePreference = 'system';
const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';
const DARK_CLASS = 'dark';

export function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.some((preference) => preference === value);
}

export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean) {
  if (preference === 'system') {
    return systemPrefersDark ? 'dark' : 'light';
  }
  return preference;
}

function readStoredPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : DEFAULT_PREFERENCE;
  } catch {
    // Storage can throw (privacy mode, blocked cookies): fall back to the system theme.
    return DEFAULT_PREFERENCE;
  }
}

function writeStoredPreference(preference: ThemePreference) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Not persisting is acceptable; the theme still applies for this session.
  }
}

function applyToDocument(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle(DARK_CLASS, resolved === DARK_CLASS);
  root.style.colorScheme = resolved;
}

/** Creates an isolated theme store. The app uses the shared one from `getThemeStore()`. */
export function createThemeStore() {
  const media = window.matchMedia(DARK_MEDIA_QUERY);
  const listeners = new Set<() => void>();
  let snapshot: ThemeSnapshot = compute(readStoredPreference());

  function compute(preference: ThemePreference): ThemeSnapshot {
    return { preference, resolved: resolveTheme(preference, media.matches) };
  }

  function update(next: ThemeSnapshot) {
    if (next.preference === snapshot.preference && next.resolved === snapshot.resolved) return;
    snapshot = next;
    applyToDocument(snapshot.resolved);
    listeners.forEach((listener) => {
      listener();
    });
  }

  function handleSystemChange() {
    update(compute(snapshot.preference));
  }

  // Arrow functions so callers can pass them around unbound (useSyncExternalStore does).
  return {
    getSnapshot: (): ThemeSnapshot => snapshot,
    subscribe: (listener: () => void) => {
      if (listeners.size === 0) media.addEventListener('change', handleSystemChange);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) media.removeEventListener('change', handleSystemChange);
      };
    },
    setPreference: (preference: ThemePreference) => {
      writeStoredPreference(preference);
      update(compute(preference));
    },
  };
}

export type ThemeStore = ReturnType<typeof createThemeStore>;

let appThemeStore: ThemeStore | undefined;

/** The app-wide store, created on first use so importing this module has no side effects. */
export function getThemeStore(): ThemeStore {
  appThemeStore ??= createThemeStore();
  return appThemeStore;
}
