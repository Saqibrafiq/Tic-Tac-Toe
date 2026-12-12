import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

import { type MotionPreference, usePreferences } from '@/shared/preferences/preferences';

const loadMotionFeatures = () => import('../motionFeatures').then((module) => module.domMax);

/** The motion setting, as Motion's option: `user` follows the OS. */
const REDUCED_MOTION = {
  system: 'user',
  reduce: 'always',
  full: 'never',
} as const satisfies Record<MotionPreference, 'user' | 'always' | 'never'>;

/**
 * Animation support for the pages that animate (the game and AI Insight). Kept out of the app
 * root so the animation library is not part of the first load.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const motion = usePreferences((state) => state.motion);
  return (
    // `strict` makes any full `motion.*` component (which would bundle every feature) an error.
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion={REDUCED_MOTION[motion]}>{children}</MotionConfig>
    </LazyMotion>
  );
}
