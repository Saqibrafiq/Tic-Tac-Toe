import { createContext } from 'react';

import type { GameStore } from './gameStore';

export const GameStoreContext = createContext<GameStore | null>(null);
