import { useTranslation } from 'react-i18next';

const REPOSITORY_URL = 'https://github.com/Saqibrafiq/Tic-Tac-Toe';

export function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted sm:px-6">
        <p>{t('app.tagline')}</p>
        <a
          href={REPOSITORY_URL}
          className="underline-offset-4 hover:text-text hover:underline"
          rel="noreferrer"
        >
          {t('app.source')}
        </a>
      </div>
    </footer>
  );
}
