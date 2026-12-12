import { describe, expect, it } from 'vitest';

import { isLanguage, matchLanguage } from './languages';

describe('languages', () => {
  it('recognises supported languages', () => {
    expect(isLanguage('de')).toBe(true);
    expect(isLanguage('es')).toBe(false);
  });

  it('matches the first supported language by its base tag', () => {
    expect(matchLanguage(['es-ES', 'FR-CA', 'de'])).toBe('fr');
    expect(matchLanguage(['es', 'it'])).toBeNull();
    expect(matchLanguage([])).toBeNull();
  });
});
