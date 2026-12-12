import i18next from 'i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LANGUAGE_STORAGE_KEY } from '@/shared/lib/languages';

import { detectLanguage, loadMessages } from './i18n';
import { de } from './locales/de';
import { en } from './locales/en';
import { fr } from './locales/fr';

describe('detectLanguage', () => {
  it('prefers the saved language', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');
    expect(detectLanguage()).toBe('fr');
  });

  it('falls back to the browser languages, then English', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['es-ES', 'de-AT']);
    expect(detectLanguage()).toBe('de');
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['es-ES']);
    expect(detectLanguage()).toBe('en');
  });

  it('ignores unreadable storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(detectLanguage()).toBe('en');
  });
});

describe('loadMessages', () => {
  it('loads each locale, and English for anything unknown', async () => {
    await expect(loadMessages('de')).resolves.toBe(de);
    await expect(loadMessages('fr')).resolves.toBe(fr);
    await expect(loadMessages('en')).resolves.toBe(en);
    await expect(loadMessages('xx')).resolves.toBe(en);
  });
});

describe('changing the language', () => {
  afterEach(async () => {
    await i18next.changeLanguage('en');
  });

  it('loads the messages, updates <html lang> and saves the choice', async () => {
    await i18next.changeLanguage('fr');
    expect(i18next.t('nav.play')).toBe('Jouer');
    expect(document.documentElement.lang).toBe('fr');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr');
  });

  it('keeps working when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await i18next.changeLanguage('de');
    expect(i18next.t('nav.play')).toBe('Spielen');
  });
});

/** Every string in a message tree, keyed by its dotted path. */
function flatten(tree: object, prefix = ''): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [key, value] of Object.entries(tree) as [string, unknown][]) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') entries.set(path, value);
    else if (typeof value === 'object' && value !== null) {
      for (const [nested, text] of flatten(value, path)) entries.set(nested, text);
    }
  }
  return entries;
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{\{(\w+)\}\}/g)].map(([, name]) => name).sort();

describe.each([
  ['de', de],
  ['fr', fr],
])('the %s translation', (_language, messages) => {
  it('uses the same placeholders as English in every message', () => {
    const english = flatten(en);
    for (const [path, text] of flatten(messages)) {
      expect.soft(placeholders(text), path).toEqual(placeholders(english.get(path) ?? ''));
    }
  });
});
