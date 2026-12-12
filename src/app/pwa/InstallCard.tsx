import { Download } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/Button/Button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/Card/Card';

import { getInstallPrompt, type InstallPrompt } from './installPrompt';

/**
 * Offers to install the app where the browser supports it. Other browsers (Safari, Firefox) have
 * their own menu entry, so nothing is shown there.
 */
export function InstallCard({ prompt = getInstallPrompt() }: { prompt?: InstallPrompt }) {
  const { t } = useTranslation();
  const { canInstall, installed } = useSyncExternalStore(prompt.subscribe, prompt.getSnapshot);
  if (!canInstall && !installed) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle level={2}>{t('settings.install.title')}</CardTitle>
        <CardDescription>
          {installed ? t('settings.install.installed') : t('settings.install.description')}
        </CardDescription>
      </CardHeader>
      {canInstall && (
        <CardFooter>
          <Button onClick={() => void prompt.install()}>
            <Download aria-hidden="true" />
            {t('settings.install.action')}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
