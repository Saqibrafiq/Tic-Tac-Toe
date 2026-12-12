import { Link } from '@tanstack/react-router';
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';

import { Logo } from './Logo';
import { MainNav } from './MainNav';

// The menus need Radix (menus, dialogs, positioning): load them right after the first paint,
// keeping their space reserved so nothing shifts.
const HeaderControls = lazy(() =>
  import('./HeaderControls').then((module) => ({ default: module.HeaderControls })),
);

function ControlsPlaceholder() {
  return (
    <>
      <span className="size-touch" />
      <span className="size-touch" />
      <span className="size-touch md:hidden" />
    </>
  );
}

export function SiteHeader() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex min-h-touch items-center gap-2 rounded-xl pr-2 font-semibold tracking-tight"
        >
          <Logo />
          {t('app.title')}
        </Link>
        <MainNav className="hidden md:block" />
        <div className="ml-auto flex items-center gap-1">
          <Suspense fallback={<ControlsPlaceholder />}>
            <HeaderControls />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
