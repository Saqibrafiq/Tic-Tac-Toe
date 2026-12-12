import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouterHistory,
} from '@tanstack/react-router';

import { HomePage } from './routes/HomePage';
import { validateInsightSearch } from './routes/insightSearch';
import { NotFoundPage } from './routes/NotFoundPage';
import { PagePending } from './routes/PagePending';
import { RouteErrorFallback } from './routes/RouteErrorFallback';
import { AppShell } from './shell/AppShell';

/*
 * Routes are defined in code (not generated from files): there are few, and each one's lazy
 * boundary is visible here. Only the home page is in the first-load bundle; every other page is
 * its own chunk, preloaded when a link to it is hovered or focused.
 */

const rootRoute = createRootRoute({ component: AppShell, notFoundComponent: NotFoundPage });

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage });

const playRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/play',
  component: lazyRouteComponent(() => import('./routes/PlayRoute'), 'PlayRoute'),
});

const insightRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/insight',
  validateSearch: validateInsightSearch,
  component: lazyRouteComponent(() => import('./routes/InsightRoute'), 'InsightRoute'),
});

const statsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/stats',
  component: lazyRouteComponent(() => import('./routes/StatsRoute'), 'StatsRoute'),
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: lazyRouteComponent(() => import('./routes/SettingsRoute'), 'SettingsRoute'),
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  playRoute,
  insightRoute,
  statsRoute,
  settingsRoute,
]);

/**
 * Search values stay plain strings both ways. The default parser turns digits into numbers
 * (`?moves=042` would lose its leading zero) and quotes strings that look like JSON.
 */
function parseSearch(searchString: string): Record<string, string> {
  return Object.fromEntries(new URLSearchParams(searchString));
}

function stringifySearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (typeof value === 'string' || typeof value === 'number') params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function createAppRouter(options: { history?: RouterHistory } = {}) {
  const router = createRouter({
    routeTree,
    ...options,
    defaultPreload: 'intent',
    // Off for the first render: a transition there would hold back the page's first full paint.
    defaultViewTransition: false,
    scrollRestoration: true,
    defaultErrorComponent: RouteErrorFallback,
    defaultPendingComponent: PagePending,
    parseSearch,
    stringifySearch,
  });
  // From the first navigation on, cross-fade pages with the View Transitions API where supported
  // (see globals.css).
  const stopWatching = router.subscribe('onResolved', () => {
    stopWatching();
    router.update({ ...router.options, defaultViewTransition: true });
  });
  return router;
}

export type AppRouter = ReturnType<typeof createAppRouter>;

declare module '@tanstack/react-router' {
  interface Register {
    router: AppRouter;
  }
}
