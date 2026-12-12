import { Outlet } from '@tanstack/react-router';
import { lazy, Suspense, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { useRouteFocus } from './useRouteFocus';

// Toasts only follow user actions or a service-worker update, so the library loads after the page.
const Toaster = lazy(() =>
  import('@/shared/ui/Toast/Toaster').then((module) => ({ default: module.Toaster })),
);

/** The layout around every page: skip link, header, the page itself and the footer. */
export function AppShell() {
  const { t } = useTranslation();
  const mainRef = useRef<HTMLElement>(null);
  useRouteFocus(mainRef);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-accent px-4 py-2 text-accent-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('app.skipToContent')}
      </a>
      <SiteHeader />
      <main
        id="main"
        ref={mainRef}
        // Focus target for the skip link and after navigation; not a tab stop.
        tabIndex={-1}
        className="page-transition mx-auto w-full max-w-5xl flex-1 px-4 py-8 outline-none sm:px-6 lg:py-12"
      >
        <Outlet />
      </main>
      <SiteFooter />
      <Suspense>
        <Toaster />
      </Suspense>
    </div>
  );
}
