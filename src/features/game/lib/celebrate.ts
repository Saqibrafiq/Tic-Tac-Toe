import type { Player } from '@/domain/game';

const PARTICLE_COUNT = 120;
const SPREAD_DEGREES = 75;
const ORIGIN_Y = 0.6;

/** Reads a player's colour from the design tokens so confetti matches the active theme. */
function playerColor(player: Player) {
  const token = player === 'X' ? '--player-x' : '--player-o';
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}

/**
 * Confetti for a win. The library is loaded on demand so it stays out of the initial bundle,
 * and it does nothing when the user prefers reduced motion.
 */
export async function celebrate(winner: Player) {
  const { default: confetti } = await import('canvas-confetti');
  const color = playerColor(winner);
  await confetti({
    particleCount: PARTICLE_COUNT,
    spread: SPREAD_DEGREES,
    origin: { y: ORIGIN_Y },
    ...(color ? { colors: [color] } : {}),
    disableForReducedMotion: true,
  });
}
