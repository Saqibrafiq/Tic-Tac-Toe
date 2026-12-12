import type { CreateTypes, Options } from 'canvas-confetti';

import type { Player } from '@/domain/game';

const PARTICLE_COUNT = 120;
const SPREAD_DEGREES = 75;
const ORIGIN_Y = 0.6;
const CANVAS_ID = 'celebration';

let launcher: CreateTypes | undefined;

/** Reads a player's colour from the design tokens so confetti matches the active theme. */
function playerColor(player: Player) {
  const token = player === 'X' ? '--player-x' : '--player-o';
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}

/**
 * A full-screen canvas for the confetti, hidden from assistive technology. The library's own
 * canvas would be unlabelled content outside every landmark.
 */
function celebrationCanvas() {
  const existing = document.getElementById(CANVAS_ID);
  if (existing instanceof HTMLCanvasElement) return existing;
  const canvas = document.createElement('canvas');
  canvas.id = CANVAS_ID;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100';
  document.body.append(canvas);
  return canvas;
}

/**
 * Confetti for a win. The library is loaded on demand so it stays out of the initial bundle.
 * Callers skip it when motion is reduced (the app setting can override the OS one).
 */
export async function celebrate(winner: Player) {
  const { create } = await import('canvas-confetti');
  launcher ??= create(celebrationCanvas(), { resize: true });
  const color = playerColor(winner);
  const options: Options = {
    particleCount: PARTICLE_COUNT,
    spread: SPREAD_DEGREES,
    origin: { y: ORIGIN_Y },
    ...(color ? { colors: [color] } : {}),
  };
  await launcher(options);
}
