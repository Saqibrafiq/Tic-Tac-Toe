import { act, screen, within } from '@testing-library/react';
import i18next from 'i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { GAME_STORAGE_KEY } from '@/features/game/store/gameStore';

import { renderApp } from './test/renderApp';

describe('App routes', () => {
  it('shows the home page with the main navigation', async () => {
    await renderApp('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Tic-Tac-Toe Lab' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Play', 'AI Insight', 'Stats', 'Settings']);
    expect(document.title).toBe('Tic-Tac-Toe Lab');
  });

  it('navigates to the game, marks the current page and moves focus to the content', async () => {
    const { user } = await renderApp('/');
    await user.click(screen.getByRole('link', { name: 'Play now' }));
    expect(await screen.findByRole('grid', { name: 'Game board' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Play' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('main')).toHaveFocus();
    expect(document.title).toBe('Play · Tic-Tac-Toe Lab');
  });

  it('loads the Insight panel in the game and links to the full analysis', async () => {
    const { user, router } = await renderApp('/play');
    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    await user.click(screen.getByRole('button', { name: 'Show AI Insight' }));
    // No Web Worker in jsdom: the panel loads, the search fails and offers a retry.
    expect(await screen.findByRole('alert')).toHaveTextContent('The search failed.');

    await user.click(screen.getByRole('link', { name: 'Open in AI Insight' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Analyse a position' }),
    ).toBeInTheDocument();
    expect(router.state.location.href).toBe('/insight?moves=4');
    expect(screen.getByRole('button', { name: 'center, X' })).toBeInTheDocument();
  });

  it('keeps the analysis position in the URL', async () => {
    const { user, router } = await renderApp('/insight?moves=40&first=O');
    expect(await screen.findByRole('button', { name: 'center, O' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'top right, empty' }));
    expect(router.state.location.href).toBe('/insight?moves=402&first=O');
  });

  it('ignores an illegal position in the URL', async () => {
    await renderApp('/insight?moves=44');
    expect(await screen.findByText('X to move')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'center, empty' })).toBeEnabled();
  });

  it('keeps a leading top-left move in the URL', async () => {
    await renderApp('/insight?moves=04');
    expect(await screen.findByRole('button', { name: 'top left, X' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'center, O' })).toBeInTheDocument();
  });

  it('shows stats from the saved games and resets them', async () => {
    localStorage.setItem(
      GAME_STORAGE_KEY,
      JSON.stringify({
        version: 3,
        state: {
          firstPlayer: 'X',
          preferredFirstPlayer: 'X',
          mode: 'ai',
          difficulty: 'easy',
          moves: [],
          cursor: 0,
          records: [
            { mode: 'ai', result: 'X', difficulty: 'easy' },
            { mode: 'ai', result: 'O', difficulty: 'unbeatable' },
            { mode: 'local', result: 'draw', difficulty: null },
          ],
        },
      }),
    );
    const { user } = await renderApp('/stats');
    const summary = await screen.findByRole('group', { name: 'Against the computer' });
    expect(summary).toHaveTextContent('Win rate50%');
    expect(screen.getByRole('group', { name: 'Two players' })).toHaveTextContent('Draws1');

    await user.click(screen.getByRole('button', { name: 'Reset stats' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Reset stats' }),
    );
    expect(screen.getByText(/No finished games yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Play a game' })).toHaveAttribute('href', '/play');
  });

  it('shows the settings with the game setup', async () => {
    await renderApp('/settings');
    expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Game setup' })).toBeInTheDocument();
  });

  it('shows a not-found page for unknown addresses', async () => {
    const { user } = await renderApp('/nowhere');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Go to the home page' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Tic-Tac-Toe Lab' }),
    ).toBeInTheDocument();
  });
});

describe('App shell', () => {
  afterEach(async () => {
    await i18next.changeLanguage('en');
  });

  it('has a skip link to the page content', async () => {
    await renderApp('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });

  it('switches the language from the header', async () => {
    const { user } = await renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Language' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Deutsch' }));
    expect(await screen.findByRole('navigation', { name: 'Hauptmenü' })).toHaveTextContent(
      'Spielen',
    );
    expect(document.documentElement.lang).toBe('de');
  });

  it('switches the theme from the header', async () => {
    const { user } = await renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Theme' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
  });

  it('opens the menu on small screens and closes it after navigating', async () => {
    const { user } = await renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Open menu' }));
    const sheet = screen.getByRole('dialog', { name: 'Menu' });
    await user.click(within(sheet).getByRole('link', { name: 'Stats' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Stats' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('applies the motion setting to the document', async () => {
    const { usePreferences } = await import('@/shared/preferences/preferences');
    await renderApp('/');
    expect(document.documentElement.dataset['motion']).toBe('system');
    act(() => {
      usePreferences.getState().setMotion('reduce');
    });
    expect(document.documentElement.dataset['motion']).toBe('reduce');
  });
});
