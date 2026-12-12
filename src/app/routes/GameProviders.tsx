import type { ReactNode } from 'react';

import { InsightProvider } from '@/features/ai-insight/InsightProvider';
import { AiOpponentProvider } from '@/features/game/ai/AiOpponentProvider';
import { createGameStore } from '@/features/game/store/gameStore';
import { GameStoreProvider } from '@/features/game/store/GameStoreProvider';
import { TooltipProvider } from '@/shared/ui/Tooltip/Tooltip';

import { useAppServices } from '../services';
import { MotionProvider } from './MotionProvider';

/**
 * What the game pages need: the shared game store, the AI worker as opponent and for Insight,
 * and tooltips. Lives in the lazily loaded pages, not in the app root, to keep the first load small.
 */
export function GameProviders({ children }: { children: ReactNode }) {
  const services = useAppServices();
  // Created once, on the first game page, then shared by every page for the app's lifetime.
  services.game.store ??= createGameStore();

  return (
    <MotionProvider>
      <TooltipProvider>
        <AiOpponentProvider chooseMove={services.ai.chooseMove}>
          <InsightProvider buildTree={services.ai.buildTree}>
            <GameStoreProvider store={services.game.store}>{children}</GameStoreProvider>
          </InsightProvider>
        </AiOpponentProvider>
      </TooltipProvider>
    </MotionProvider>
  );
}
