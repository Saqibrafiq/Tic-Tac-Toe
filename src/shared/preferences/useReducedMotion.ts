import { useSyncExternalStore } from 'react';

import { usePreferences } from './preferences';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener('change', onChange);
  return () => {
    media.removeEventListener('change', onChange);
  };
}

function systemPrefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** True when animations should be minimal: the user's override, or else the OS setting. */
export function useReducedMotion() {
  const motion = usePreferences((state) => state.motion);
  const systemReduces = useSyncExternalStore(subscribe, systemPrefersReducedMotion);
  switch (motion) {
    case 'reduce':
      return true;
    case 'full':
      return false;
    case 'system':
      return systemReduces;
  }
}
