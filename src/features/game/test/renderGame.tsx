import { act, render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { TooltipProvider } from '@/shared/ui/Tooltip/Tooltip';
import { memoryStorage } from '@/test/memoryStorage';

import { createGameStore } from '../store/gameStore';
import { GameStoreProvider } from '../store/GameStoreProvider';

/** Renders UI with a fresh, in-memory game store; returns the store for setup and assertions. */
export function renderGame(ui: ReactElement, store = createGameStore(memoryStorage())) {
  const user = userEvent.setup();
  const result = render(
    <TooltipProvider>
      <GameStoreProvider store={store}>{ui}</GameStoreProvider>
    </TooltipProvider>,
  );
  return { ...result, store, user };
}

/** Plays a sequence of cells through the store. */
export function playMoves(store: ReturnType<typeof createGameStore>, cells: readonly number[]) {
  act(() => {
    for (const cell of cells) store.getState().play(cell);
  });
}
