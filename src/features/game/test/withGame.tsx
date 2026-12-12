import type { ReactNode } from 'react';

import type { Player } from '@/domain/game';
import { TooltipProvider } from '@/shared/ui/Tooltip/Tooltip';
import { memoryStorage } from '@/test/memoryStorage';

import { createGameStore } from '../store/gameStore';
import { GameStoreProvider } from '../store/GameStoreProvider';

interface GameSetup {
  moves?: readonly number[];
  firstPlayer?: Player;
  /** Width of the frame around the story; game parts need a sized container. */
  frameClassName?: string;
}

/** Storybook decorator: a fresh in-memory game store, optionally with moves already played. */
export function withGame({
  moves = [],
  firstPlayer = 'X',
  frameClassName = 'w-80',
}: GameSetup = {}) {
  return function GameDecorator(Story: () => ReactNode) {
    const store = createGameStore(memoryStorage());
    store.getState().setFirstPlayer(firstPlayer);
    for (const cell of moves) store.getState().play(cell);
    return (
      <TooltipProvider>
        <GameStoreProvider store={store}>
          <div className={frameClassName}>
            <Story />
          </div>
        </GameStoreProvider>
      </TooltipProvider>
    );
  };
}
