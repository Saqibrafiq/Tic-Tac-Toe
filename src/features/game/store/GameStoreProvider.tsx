import { type ReactNode, useState } from 'react';

import { createGameStore, type GameStore } from './gameStore';
import { GameStoreContext } from './gameStoreContext';

/**
 * Provides one game store to the tree. A context (rather than a module singleton) keeps tests
 * isolated and allows more than one board on a page later (e.g. replays).
 */
export function GameStoreProvider({ children, store }: { children: ReactNode; store?: GameStore }) {
  const [value] = useState(() => store ?? createGameStore());
  return <GameStoreContext value={value}>{children}</GameStoreContext>;
}
