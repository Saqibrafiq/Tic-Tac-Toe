import type { ReactNode } from 'react';

import type { CellIndex, Player } from '@/domain/game';
import { TooltipProvider } from '@/shared/ui/Tooltip/Tooltip';
import { memoryStorage } from '@/test/memoryStorage';

import { createGameStore, type GameMode } from '../store/gameStore';
import { GameStoreProvider } from '../store/GameStoreProvider';

interface GameSetup {
  moves?: readonly number[];
  firstPlayer?: Player;
  mode?: GameMode;
  /** Width of the frame around the story; game parts need a sized container. */
  frameClassName?: string;
}

/** Storybook decorator: a fresh in-memory game store, optionally with moves already played. */
export function withGame({
  moves = [],
  firstPlayer = 'X',
  mode = 'local',
  frameClassName = 'w-80',
}: GameSetup = {}) {
  return function GameDecorator(Story: () => ReactNode) {
    const store = createGameStore(memoryStorage());
    store.getState().setMode(mode);
    store.getState().setFirstPlayer(firstPlayer);
    // Moves are applied directly so stories can show any position in either mode.
    for (const cell of moves) {
      const { game } = store.getState();
      if (mode === 'ai' && game.status.kind === 'in-progress' && game.status.turn === 'O') {
        store.getState().playAi(cell as CellIndex, game.cursor);
      } else {
        store.getState().play(cell);
      }
    }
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
