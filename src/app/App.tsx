import { LazyMotion, MotionConfig } from 'motion/react';

import { GamePage } from '@/features/game/components/GamePage/GamePage';
import { GameStoreProvider } from '@/features/game/store/GameStoreProvider';
import { TooltipProvider } from '@/shared/ui/Tooltip/Tooltip';

const loadMotionFeatures = () => import('./motionFeatures').then((module) => module.domMax);

/** Composition root: app-wide providers around the game. */
export function App() {
  return (
    // `strict` makes any full `motion.*` component (which would bundle every feature) an error.
    <LazyMotion features={loadMotionFeatures} strict>
      {/* Respects the OS "reduce motion" setting for every Motion animation. */}
      <MotionConfig reducedMotion="user">
        <TooltipProvider>
          <GameStoreProvider>
            <GamePage />
          </GameStoreProvider>
        </TooltipProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
