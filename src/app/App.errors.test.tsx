import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AppErrorFallback } from './shell/AppErrorFallback';
import { renderApp } from './test/renderApp';

const failing = vi.hoisted(() => ({ fail: true }));

vi.mock('./routes/StatsRoute', () => ({
  StatsRoute: () => {
    if (failing.fail) throw new Error('Stats exploded');
    return <h1>Stats recovered</h1>;
  },
}));

describe('route errors', () => {
  it('shows a friendly error inside the layout and can retry', async () => {
    // React logs caught render errors; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { user } = await renderApp('/stats');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByText('Stats exploded')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/');

    failing.fail = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Stats recovered' })).toBeInTheDocument();
  });

  it('reloads the page on request', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    failing.fail = true;
    const { user } = await renderApp('/stats');
    await user.click(await screen.findByRole('button', { name: 'Reload' }));
    expect(reload).toHaveBeenCalledOnce();
  });
});

describe('AppErrorFallback', () => {
  it('offers to retry or reload, with the error details', async () => {
    const user = userEvent.setup();
    const reset = vi.fn();
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    render(<AppErrorFallback error={new Error('Kaboom')} resetErrorBoundary={reset} />);

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('Kaboom')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Reload' }));
    expect(reload).toHaveBeenCalledOnce();
  });

  it('describes errors that are not Error objects', () => {
    render(<AppErrorFallback error="plain failure" resetErrorBoundary={vi.fn()} />);
    expect(screen.getByText('plain failure')).toBeInTheDocument();
  });
});
