import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * App-wide user preferences that several features read: sound and the motion override.
 * The theme has its own store (it must apply before React loads), and the language is kept by
 * i18next.
 */

/** `system` follows the OS "reduce motion" setting; the others override it. */
export const MOTION_PREFERENCES = ['system', 'reduce', 'full'] as const;
export type MotionPreference = (typeof MOTION_PREFERENCES)[number];

/** Must match the key read by the inline script in index.html. */
export const PREFERENCES_STORAGE_KEY = 'tttlab-preferences';
const STORAGE_VERSION = 1;

export interface Preferences {
  /** Sound effects for moves and results. Off by default: pages should not make noise unasked. */
  readonly sound: boolean;
  readonly motion: MotionPreference;
}

export const DEFAULT_PREFERENCES: Preferences = { sound: false, motion: 'system' };

interface PreferencesState extends Preferences {
  setSound: (sound: boolean) => void;
  setMotion: (motion: MotionPreference) => void;
}

/** Validates stored preferences; anything invalid falls back to the defaults. */
export function restorePreferences(raw: unknown): Preferences {
  // Checked by hand: two fields do not justify loading a schema library on every page.
  if (typeof raw !== 'object' || raw === null) return DEFAULT_PREFERENCES;
  const { sound, motion } = raw as Record<string, unknown>;
  const validMotion = MOTION_PREFERENCES.find((preference) => preference === motion);
  return typeof sound === 'boolean' && validMotion
    ? { sound, motion: validMotion }
    : DEFAULT_PREFERENCES;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setSound: (sound) => {
        set({ sound });
      },
      setMotion: (motion) => {
        set({ motion });
      },
    }),
    {
      name: PREFERENCES_STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ sound, motion }): Preferences => ({ sound, motion }),
      merge: (persisted, current) => ({ ...current, ...restorePreferences(persisted) }),
    },
  ),
);
