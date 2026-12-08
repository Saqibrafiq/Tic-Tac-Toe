import { useSyncExternalStore } from 'react';

import { getThemeStore, type ThemeStore } from '@/shared/lib/theme';

/** Current theme preference and resolved theme, plus a setter. Re-renders on system changes. */
export function useTheme(store: ThemeStore = getThemeStore()) {
  const { preference, resolved } = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return { preference, resolvedTheme: resolved, setPreference: store.setPreference };
}
