import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { GameControls } from './GameControls';

describe('GameControls', () => {
  it('disables undo and redo until there is something to undo or redo', async () => {
    const { store, user } = renderGame(<GameControls />);
    const undo = screen.getByRole('button', { name: 'Undo' });
    const redo = screen.getByRole('button', { name: 'Redo' });
    expect(undo).toBeDisabled();
    expect(redo).toBeDisabled();

    playMoves(store, [0, 4]);
    expect(undo).toBeEnabled();

    await user.click(undo);
    expect(store.getState().game.cursor).toBe(1);
    expect(redo).toBeEnabled();

    await user.click(redo);
    expect(store.getState().game.cursor).toBe(2);
  });

  it('starts a new game', async () => {
    const { store, user } = renderGame(<GameControls />);
    playMoves(store, [0]);
    await user.click(screen.getByRole('button', { name: 'New game' }));
    expect(store.getState().game.moves).toEqual([]);
  });

  it('exposes keyboard shortcuts to assistive technology', () => {
    renderGame(<GameControls />);
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+Z Meta+Z',
    );
    expect(screen.getByRole('button', { name: 'New game' })).toHaveAttribute(
      'aria-keyshortcuts',
      'R',
    );
  });

  it('chooses who moves first', async () => {
    const { store, user } = renderGame(<GameControls />);
    const group = screen.getByRole('radiogroup', { name: 'First player' });
    expect(group).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'O' }));
    expect(store.getState().preferredFirstPlayer).toBe('O');
    expect(store.getState().game.firstPlayer).toBe('O');
  });
});
