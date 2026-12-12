import { LazyMotion, MotionConfig } from 'motion/react';
import { lazy, Suspense, useEffect, useState } from 'react';

import { AiOpponentProvider } from '@/features/game/ai/AiOpponentProvider';
import { GamePage } from '@/features/game/components/GamePage/GamePage';
import { GameStoreProvider } from '@/features/game/store/GameStoreProvider';
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton';
import { TooltipProvider } from '@/shared/ui/Tooltip/Tooltip';
import { createAiWorkerClient } from '@/workers/aiClient';

const loadMotionFeatures = () => import('./motionFeatures').then((module) => module.domMax);

// AI Insight (d3-hierarchy and the tree view) loads only when it is first opened.
const InsightPanel = lazy(() =>
  import('./InsightPanelWithWorker').then((module) => ({
    default: module.InsightPanelWithWorker,
  })),
);

/** Composition root: app-wide providers around the game. */
export function App() {
  // One AI worker for the app's lifetime (started on first use); its search cache warms up as
  // games are played.
  const [ai] = useState(createAiWorkerClient);
  useEffect(() => ai.terminate, [ai]);

  return (
    // `strict` makes any full `motion.*` component (which would bundle every feature) an error.
    <LazyMotion features={loadMotionFeatures} strict>
      {/* Respects the OS "reduce motion" setting for every Motion animation. */}
      <MotionConfig reducedMotion="user">
        <TooltipProvider>
          <AiOpponentProvider chooseMove={ai.chooseMove}>
            <GameStoreProvider>
              <GamePage
                renderInsight={(position) => (
                  <Suspense fallback={<Skeleton className="h-96" />}>
                    <InsightPanel position={position} buildTree={ai.buildTree} />
                  </Suspense>
                )}
              />
            </GameStoreProvider>
          </AiOpponentProvider>
        </TooltipProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
