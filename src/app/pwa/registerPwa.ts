import type { TFunction } from 'i18next';

import { toast } from '@/shared/ui/Toast/toast';

/** The part of vite-plugin-pwa's `registerSW` used here (passed in, so tests need no plugin). */
export type RegisterServiceWorker = (options: {
  onNeedRefresh?: () => void;
  onOfflineReady?: () => void;
}) => (reloadPage?: boolean) => Promise<void>;

/**
 * Registers the service worker. A new version waits until the person chooses to update (never
 * mid-game), and the first install says the app now works offline.
 */
export function registerPwa(register: RegisterServiceWorker, t: TFunction) {
  const updateServiceWorker = register({
    onNeedRefresh: () => {
      toast(t('pwa.updateAvailable'), {
        duration: Number.POSITIVE_INFINITY,
        action: {
          label: t('pwa.update'),
          onClick: () => void updateServiceWorker(true),
        },
      });
    },
    onOfflineReady: () => {
      toast(t('pwa.offlineReady'));
    },
  });
}
