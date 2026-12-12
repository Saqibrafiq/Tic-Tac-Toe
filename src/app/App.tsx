import { RouterProvider } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { usePreferences } from '@/shared/preferences/preferences';
import { createAiWorkerClient } from '@/workers/aiClient';

import { type AppRouter, createAppRouter } from './router';
import { type AppServices, AppServicesContext } from './services';
import { AppErrorFallback } from './shell/AppErrorFallback';

function createServices(): AppServices {
  // One AI worker for the app's lifetime (started on first use), shared by the opponent and
  // AI Insight; its search cache warms up as games are played.
  return { ai: createAiWorkerClient(), game: { store: null } };
}

/**
 * Composition root: the error boundary, shared services and the router. Pages add what they
 * need themselves (GameProviders, MotionProvider), so the first load stays small.
 */
export function App({ router: givenRouter }: { router?: AppRouter }) {
  const [router] = useState(() => givenRouter ?? createAppRouter());
  const [services] = useState(createServices);
  useEffect(() => services.ai.terminate, [services]);

  const motion = usePreferences((state) => state.motion);
  useEffect(() => {
    // CSS (transitions, view transitions) reads the override from here.
    document.documentElement.dataset['motion'] = motion;
  }, [motion]);

  return (
    <ErrorBoundary FallbackComponent={AppErrorFallback}>
      <AppServicesContext value={services}>
        <RouterProvider router={router} />
      </AppServicesContext>
    </ErrorBoundary>
  );
}
