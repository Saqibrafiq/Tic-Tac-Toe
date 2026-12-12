import { Link } from '@tanstack/react-router';
import { Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/Button/Button';
import { ErrorState } from '@/shared/ui/ErrorState/ErrorState';

/** Any unknown address. */
export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <ErrorState
      kind="not-found"
      title={t('errors.notFound.title')}
      description={t('errors.notFound.description')}
    >
      <title>{t('app.pageTitle', { page: t('errors.notFound.title') })}</title>
      <Button asChild variant="outline">
        <Link to="/">
          <Home aria-hidden="true" />
          {t('errors.home')}
        </Link>
      </Button>
    </ErrorState>
  );
}
