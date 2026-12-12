import { useEffect } from 'react';

import { celebrate } from '../lib/celebrate';
import { HUMAN_PLAYER } from '../store/gameStore';
import { useGameStore } from '../store/useGameStore';

/**
 * Fires confetti when a move wins the game: not when a won position is revisited or restored,
 * and not when the computer beats you.
 */
export function useCelebration() {
  const lastEvent = useGameStore((state) => state.lastEvent);
  const eventId = useGameStore((state) => state.eventId);
  const status = useGameStore((state) => state.game.status);
  const mode = useGameStore((state) => state.mode);

  useEffect(() => {
    if (lastEvent?.type !== 'played' || status.kind !== 'won') return;
    if (mode === 'ai' && status.winner !== HUMAN_PLAYER) return;
    void celebrate(status.winner);
  }, [eventId, lastEvent, status, mode]);
}
