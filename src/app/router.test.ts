import { createMemoryHistory } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';

import { createAppRouter } from './router';

describe('createAppRouter', () => {
  it('cross-fades pages only after the first one has loaded', async () => {
    const router = createAppRouter({ history: createMemoryHistory({ initialEntries: ['/'] }) });
    expect(router.options.defaultViewTransition).toBe(false);

    await router.load();

    expect(router.options.defaultViewTransition).toBe(true);
  });
});
