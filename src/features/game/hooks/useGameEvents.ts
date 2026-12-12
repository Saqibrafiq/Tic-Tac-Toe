import { useEffect, useEffectEvent } from 'react';

import type { GameEvent, GameStoreState } from '../store/gameStore';
import { useGameStoreApi } from '../store/useGameStore';

/**
 * Calls `onEvent` for each game event that happens while the component is mounted. Events from
 * before it mounted are ignored, so returning to the game page does not replay the last
 * celebration or sound.
 */
export function useGameEvents(onEvent: (event: GameEvent, state: GameStoreState) => void) {
  const store = useGameStoreApi();
  const handle = useEffectEvent(onEvent);

  useEffect(
    () =>
      store.subscribe((state, previous) => {
        if (state.eventId !== previous.eventId && state.lastEvent) handle(state.lastEvent, state);
      }),
    [store],
  );
}
