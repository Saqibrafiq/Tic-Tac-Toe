import 'i18next';

import type { Messages } from './locales/en';

// Makes t('game.status.turn') type-checked against the English messages.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: Messages };
  }
}
