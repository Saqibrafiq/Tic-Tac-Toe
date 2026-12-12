import { RefreshCw, RotateCcw } from 'lucide-react';
import type { FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/Button/Button';
import { ErrorState } from '@/shared/ui/ErrorState/ErrorState';

/** Last resort when the app itself crashes, outside any page: no router or layout is assumed. */
export function AppErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const { t } = useTranslation();
  return (
    <main className="px-4">
      <ErrorState
        title={t('errors.title')}
        description={t('errors.description')}
        details={error instanceof Error ? error.message : String(error)}
        detailsLabel={t('errors.details')}
      >
        <Button onClick={resetErrorBoundary}>
          <RotateCcw aria-hidden="true" />
          {t('errors.retry')}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            window.location.reload();
          }}
        >
          <RefreshCw aria-hidden="true" />
          {t('errors.reload')}
        </Button>
      </ErrorState>
    </main>
  );
}
