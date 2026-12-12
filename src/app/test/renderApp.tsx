import { createMemoryHistory } from '@tanstack/react-router';
import { act, render } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { App } from '../App';
import { createAppRouter } from '../router';

/** Renders the whole app at `path`, with in-memory history. */
export async function renderApp(path = '/') {
  const user = userEvent.setup();
  const router = createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }) });
  // Resolve the first route (and its lazy component) before asserting.
  await act(() => router.load());
  const result = render(<App router={router} />);
  return { ...result, router, user };
}
