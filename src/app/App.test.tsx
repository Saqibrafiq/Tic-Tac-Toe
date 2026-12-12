import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { App } from './App';

describe('App', () => {
  it('renders the app title as the main heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Tic-Tac-Toe Lab' })).toBeInTheDocument();
  });
});

describe('App with AI Insight', () => {
  it('loads the Insight panel when it is opened', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Show AI Insight' }));
    // No Web Worker in jsdom: the panel loads, the search fails and offers a retry.
    expect(await screen.findByRole('heading', { name: 'AI Insight' })).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('The search failed.');
  });
});
