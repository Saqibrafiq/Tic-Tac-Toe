import i18next, { type BackendModule, type ReadCallback } from 'i18next';
import { initReactI18next } from 'react-i18next';

import {
  DEFAULT_LANGUAGE,
  isLanguage,
  type Language,
  LANGUAGE_STORAGE_KEY,
  LANGUAGES,
  matchLanguage,
} from '@/shared/lib/languages';

import { en, type Translation } from './locales/en';

/** English is bundled; other languages are separate chunks fetched when first used. */
const LOADERS: Record<Exclude<Language, 'en'>, () => Promise<Translation>> = {
  de: () => import('./locales/de').then((module) => module.de),
  fr: () => import('./locales/fr').then((module) => module.fr),
};

export function loadMessages(language: string): Promise<Translation> {
  if (!isLanguage(language) || language === 'en') return Promise.resolve(en);
  return LOADERS[language]();
}

/** An i18next backend that loads a language's messages on demand. */
const lazyLocales: BackendModule = {
  type: 'backend',
  init: () => undefined,
  read: (language: string, _namespace: string, callback: ReadCallback) => {
    loadMessages(language).then(
      (messages) => {
        callback(null, messages);
      },
      (error: unknown) => {
        callback(error instanceof Error ? error : new Error(String(error)), false);
      },
    );
  },
};

function readStoredLanguage() {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeLanguage(language: string) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Not persisting is acceptable; the language still applies for this visit.
  }
}

/** The saved choice, else the browser's preferred supported language, else English. */
export function detectLanguage(): Language {
  const stored = readStoredLanguage();
  if (isLanguage(stored)) return stored;
  return matchLanguage(navigator.languages) ?? DEFAULT_LANGUAGE;
}

/**
 * Initialises the shared i18next instance in the detected language (loading its messages before
 * the first render). Later changes, from the language menu or settings, are saved and update
 * `<html lang>`.
 */
export async function initI18n(language: Language = detectLanguage()) {
  if (i18next.isInitialized) return i18next;

  await i18next
    .use(lazyLocales)
    .use(initReactI18next)
    .init({
      lng: language,
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: LANGUAGES,
      load: 'languageOnly',
      resources: { en: { translation: en } },
      // English is bundled above; the backend loads the rest.
      partialBundledLanguages: true,
      interpolation: { escapeValue: false }, // React already escapes output.
      returnNull: false,
    });

  document.documentElement.lang = i18next.resolvedLanguage ?? DEFAULT_LANGUAGE;
  i18next.on('languageChanged', (next) => {
    document.documentElement.lang = next;
    storeLanguage(next);
  });
  return i18next;
}
