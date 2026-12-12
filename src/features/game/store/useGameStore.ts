import { use } from 'react';
import { useStore } from 'zustand';

import type { GameStoreState } from './gameStore';
import { GameStoreContext } from './gameStoreContext';

/** Selects from the nearest game store. Components re-render only when the selection changes. */
export function useGameStore<T>(selector: (state: GameStoreState) => T): T {
  const store = use(GameStoreContext);
  if (!store) {
    throw new Error('useGameStore must be used inside <GameStoreProvider>');
  }
  return useStore(store, selector);
}
