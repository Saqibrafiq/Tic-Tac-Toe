import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getThemeStore } from '@/shared/lib/theme';

import { toast } from './toast';
import { Toaster } from './Toaster';

describe('Toaster', () => {
  it('shows toasts in a labelled notifications region', async () => {
    render(<Toaster />);

    act(() => {
      toast('Game saved', { description: 'You can continue later.' });
    });

    expect(await screen.findByText('Game saved')).toBeInTheDocument();
    expect(screen.getByText('You can continue later.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /notifications/i })).toBeInTheDocument();
  });

  it('follows the resolved app theme', async () => {
    act(() => {
      getThemeStore().setPreference('dark');
    });
    render(<Toaster />);
    act(() => {
      toast('Dark toast');
    });
    await screen.findByText('Dark toast');

    expect(document.querySelector('[data-sonner-toaster]')).toHaveAttribute(
      'data-sonner-theme',
      'dark',
    );
  });
});
