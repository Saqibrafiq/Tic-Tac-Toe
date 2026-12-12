import { useReducedMotion } from '@/shared/preferences/useReducedMotion';

import { celebrate } from '../lib/celebrate';
import { HUMAN_PLAYER } from '../store/gameStore';
import { useGameEvents } from './useGameEvents';

/**
 * Fires confetti when a move wins the game: not when a won position is revisited or restored,
 * not when the computer beats you, and not when motion is reduced.
 */
export function useCelebration() {
  const reducedMotion = useReducedMotion();

  useGameEvents((event, { game, mode }) => {
    const { status } = game;
    if (reducedMotion || event.type !== 'played' || status.kind !== 'won') return;
    if (mode === 'ai' && status.winner !== HUMAN_PLAYER) return;
    void celebrate(status.winner);
  });
}
