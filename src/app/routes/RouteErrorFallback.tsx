import { type ErrorComponentProps, Link, useRouter } from '@tanstack/react-router';
import { Home, RefreshCw, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/Button/Button';
import { ErrorState } from '@/shared/ui/ErrorState/ErrorState';

/**
 * A page failed to render or load (often a stale chunk after a new deploy). The header and
 * navigation stay usable around it.
 */
export function RouteErrorFallback({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <ErrorState
      title={t('errors.title')}
      description={t('errors.description')}
      details={error instanceof Error ? error.message : String(error)}
      detailsLabel={t('errors.details')}
    >
      <Button
        onClick={() => {
          reset();
          void router.invalidate();
        }}
      >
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
      <Button asChild variant="ghost">
        <Link to="/">
          <Home aria-hidden="true" />
          {t('errors.home')}
        </Link>
      </Button>
    </ErrorState>
  );
}
