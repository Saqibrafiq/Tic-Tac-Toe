/**
 * Motion presets for the `motion` library, mirroring the CSS motion tokens in tokens.css.
 * Components use these instead of ad-hoc numbers so animations feel consistent.
 */

/** Seconds, matching --duration-* in tokens.css. */
export const DURATION = {
  fast: 0.12,
  base: 0.2,
  slow: 0.32,
  draw: 0.36,
} as const;

/** Matches --ease-out-expo. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const SPRING = {
  /** UI feedback: indicators, presses. */
  snappy: { type: 'spring', stiffness: 520, damping: 34 },
  /** Larger movements: panels, page content. */
  gentle: { type: 'spring', stiffness: 260, damping: 28 },
} as const;

/** Delay between items in a staggered entrance. */
export const STAGGER = 0.035;
