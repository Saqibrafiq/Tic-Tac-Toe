import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createThemeStore } from '@/shared/lib/theme';

import { useTheme } from './useTheme';

describe('useTheme', () => {
  it('returns the current theme and re-renders when it changes', () => {
    const store = createThemeStore();
    const { result } = renderHook(() => useTheme(store));
    expect(result.current.preference).toBe('system');
    expect(result.current.resolvedTheme).toBe('light');

    act(() => {
      result.current.setPreference('dark');
    });

    expect(result.current.preference).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
  });

  it('uses the app-wide store by default', () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.preference).toBe('system');
  });
});
