import { use } from 'react';
import { useStore } from 'zustand';

import type { GameStore, GameStoreState } from './gameStore';
import { GameStoreContext } from './gameStoreContext';

/** The nearest game store itself, for subscriptions outside rendering. */
export function useGameStoreApi(): GameStore {
  const store = use(GameStoreContext);
  if (!store) {
    throw new Error('useGameStore must be used inside <GameStoreProvider>');
  }
  return store;
}

/** Selects from the nearest game store. Components re-render only when the selection changes. */
export function useGameStore<T>(selector: (state: GameStoreState) => T): T {
  return useStore(useGameStoreApi(), selector);
}
