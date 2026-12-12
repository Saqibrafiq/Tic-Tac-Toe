import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './locales/en';

const DEFAULT_LANGUAGE = 'en';

/**
 * Initialises the shared i18next instance. English only for now; more locales and language
 * detection arrive with the settings page.
 */
export async function initI18n() {
  if (i18next.isInitialized) return i18next;

  await i18next.use(initReactI18next).init({
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    resources: { en: { translation: en } },
    interpolation: { escapeValue: false }, // React already escapes output.
    returnNull: false,
  });
  return i18next;
}
