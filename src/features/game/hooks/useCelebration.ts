import { useEffect } from 'react';

import { celebrate } from '../lib/celebrate';
import { useGameStore } from '../store/useGameStore';

/** Fires confetti when a move wins the game (not when a won position is revisited or restored). */
export function useCelebration() {
  const lastEvent = useGameStore((state) => state.lastEvent);
  const eventId = useGameStore((state) => state.eventId);
  const status = useGameStore((state) => state.game.status);

  useEffect(() => {
    if (lastEvent?.type !== 'played' || status.kind !== 'won') return;
    void celebrate(status.winner);
  }, [eventId, lastEvent, status]);
}
