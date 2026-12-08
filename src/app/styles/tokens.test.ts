// @vitest-environment node
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('tokens.css', import.meta.url), 'utf8');

/**
 * Guards WCAG 2.2 AA contrast for the colour tokens in both themes, so a token tweak cannot
 * silently break accessibility. Ratios: 4.5:1 for text, 3:1 for UI boundaries and focus rings.
 */

const TEXT_CONTRAST = 4.5;
const NON_TEXT_CONTRAST = 3;

function tokensIn(selector: string): Map<string, string> {
  const block = new RegExp(`(?:^|\\s)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`).exec(css);
  if (!block?.[1]) throw new Error(`No ${selector} block in tokens.css`);
  const tokens = new Map<string, string>();
  for (const [, name, value] of block[1].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
    if (name && value) tokens.set(name, value);
  }
  return tokens;
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) =>
    c <= 0.039_28 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT_ON_BACKGROUNDS = {
  foregrounds: ['text', 'muted', 'player-x', 'player-o', 'success', 'danger'],
  backgrounds: ['bg', 'surface', 'surface-muted'],
};

const PAIRS: [fg: string, bg: string, min: number][] = [
  ...TEXT_ON_BACKGROUNDS.foregrounds.flatMap((fg) =>
    TEXT_ON_BACKGROUNDS.backgrounds.map((bg): [string, string, number] => [fg, bg, TEXT_CONTRAST]),
  ),
  ['accent-foreground', 'accent', TEXT_CONTRAST],
  ['danger-foreground', 'danger', TEXT_CONTRAST],
  ['border-strong', 'bg', NON_TEXT_CONTRAST],
  ['border-strong', 'surface', NON_TEXT_CONTRAST],
  ['ring', 'bg', NON_TEXT_CONTRAST],
  ['ring', 'surface', NON_TEXT_CONTRAST],
];

describe.each([
  ['light', ':root'],
  ['dark', '.dark'],
])('%s theme colour contrast', (_theme, selector) => {
  const tokens = tokensIn(selector);

  it.each(PAIRS)('%s on %s ≥ %d:1', (fg, bg, min) => {
    const fgValue = tokens.get(fg);
    const bgValue = tokens.get(bg);
    expect(fgValue, `--${fg}`).toBeDefined();
    expect(bgValue, `--${bg}`).toBeDefined();
    expect(contrast(fgValue ?? '', bgValue ?? '')).toBeGreaterThanOrEqual(min);
  });
});
