import { createContext, use } from 'react';

import type { GameStore } from '@/features/game/store/gameStore';
import type { createAiWorkerClient } from '@/workers/aiClient';

/**
 * App-lifetime services that pages share. Only types are imported here, so the game engine and
 * store code stay out of the first-load bundle until a page that needs them loads.
 */
export interface AppServices {
  readonly ai: ReturnType<typeof createAiWorkerClient>;
  /** The one game store, created by the first page that needs it (see GameProviders). */
  readonly game: { store: GameStore | null };
}

export const AppServicesContext = createContext<AppServices | null>(null);

export function useAppServices(): AppServices {
  const services = use(AppServicesContext);
  if (!services) throw new Error('useAppServices must be used inside <App>');
  return services;
}
