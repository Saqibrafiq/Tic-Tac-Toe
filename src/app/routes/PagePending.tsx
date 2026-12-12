import { useTranslation } from 'react-i18next';

import { Skeleton } from '@/shared/ui/Skeleton/Skeleton';

/** Shown while a page's code loads, if that takes noticeably long. */
export function PagePending() {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t('app.loading')} className="flex flex-col gap-4">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-64" />
    </div>
  );
}
