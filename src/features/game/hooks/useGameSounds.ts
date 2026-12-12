import { playSound } from '@/shared/lib/sound';
import { usePreferences } from '@/shared/preferences/preferences';

import { soundFor } from '../lib/sounds';
import { useGameEvents } from './useGameEvents';

/** Plays a sound for each move, rejected move and result, when sound is switched on. */
export function useGameSounds() {
  const enabled = usePreferences((state) => state.sound);

  useGameEvents((event, state) => {
    if (!enabled) return;
    const effect = soundFor(event, state);
    if (effect) playSound(effect);
  });
}
