import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderGame } from '../../test/renderGame';
import { GameSetup } from './GameSetup';

describe('GameSetup', () => {
  it('starts in two-player mode without a difficulty choice', () => {
    renderGame(<GameSetup />);
    expect(screen.getByRole('radio', { name: '2 players' })).toBeChecked();
    expect(screen.queryByRole('radiogroup', { name: 'Difficulty' })).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'X' })).toBeChecked();
  });

  it('switches to playing the computer and picks a difficulty', async () => {
    const { store, user } = renderGame(<GameSetup />);
    await user.click(screen.getByRole('radio', { name: 'vs computer' }));
    expect(store.getState().mode).toBe('ai');

    expect(screen.getByRole('radio', { name: 'Medium' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Unbeatable' }));
    expect(store.getState().difficulty).toBe('unbeatable');
  });

  it('lets you choose who moves first', async () => {
    const { store, user } = renderGame(<GameSetup />);
    await user.click(screen.getByRole('radio', { name: 'O' }));
    expect(store.getState().game.firstPlayer).toBe('O');

    await user.click(screen.getByRole('radio', { name: 'vs computer' }));
    expect(screen.getByRole('radio', { name: 'Computer' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'You' }));
    expect(store.getState().game.firstPlayer).toBe('X');
  });

  it('asks for both players’ names in two-player mode only', async () => {
    const { store, user } = renderGame(<GameSetup />);
    await user.type(screen.getByRole('textbox', { name: 'Player X' }), 'Ada');
    await user.type(screen.getByRole('textbox', { name: 'Player O' }), 'Grace');

    expect(store.getState().playerNames).toEqual({ X: 'Ada', O: 'Grace' });
    expect(screen.getByRole('radio', { name: 'Ada' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Grace' })).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'vs computer' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
