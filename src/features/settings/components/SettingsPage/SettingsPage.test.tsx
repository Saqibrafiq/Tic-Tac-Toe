import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import i18next from 'i18next';
import { afterEach, describe, expect, it } from 'vitest';

import { THEME_STORAGE_KEY } from '@/shared/lib/theme';
import { usePreferences } from '@/shared/preferences/preferences';

import { SettingsPage } from './SettingsPage';

describe('SettingsPage', () => {
  afterEach(async () => {
    await i18next.changeLanguage('en');
  });

  it('renders the slots supplied by the app', () => {
    render(<SettingsPage gameSettings={<p>Game options</p>} install={<p>Install card</p>} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Game options')).toBeInTheDocument();
    expect(screen.getByText('Install card')).toBeInTheDocument();
  });

  it('changes and saves the theme', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('changes the motion and sound preferences', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);
    await user.click(screen.getByRole('radio', { name: 'Reduced' }));
    expect(usePreferences.getState().motion).toBe('reduce');

    const soundSwitch = screen.getByRole('switch', { name: 'Sound effects' });
    expect(soundSwitch).toHaveAccessibleDescription('Short tones for moves and results.');
    await user.click(soundSwitch);
    expect(usePreferences.getState().sound).toBe(true);
  });

  it('switches the language', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);
    const english = screen.getByRole('radio', { name: 'English' });
    expect(english).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Deutsch' }));
    // The German strings load lazily, so the switch completes a moment later.
    await waitFor(() => {
      expect(i18next.language).toBe('de');
    });
  });
});
