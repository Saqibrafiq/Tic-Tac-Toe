import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { Scoreboard } from './Scoreboard';

describe('Scoreboard', () => {
  it('counts wins and draws, including the game just finished', async () => {
    const { store } = renderGame(<Scoreboard />);
    expect(screen.getByText('X wins').nextElementSibling).toHaveTextContent('0');

    playMoves(store, [0, 3, 1, 4, 2]);
    expect(await screen.findByText('X wins')).toBeInTheDocument();
    expect(screen.getByText('X wins').nextElementSibling).toHaveTextContent('1');
    expect(screen.getByText('O wins').nextElementSibling).toHaveTextContent('0');
    expect(screen.getByText('Draws').nextElementSibling).toHaveTextContent('0');
  });
});

describe('Scoreboard against the computer', () => {
  it('labels the score as yours and the computer’s, separate from two-player games', () => {
    const { store } = renderGame(<Scoreboard />);
    playMoves(store, [0, 3, 1, 4, 2]);
    act(() => {
      store.getState().setMode('ai');
    });
    expect(screen.getByText('Your wins').nextElementSibling).toHaveTextContent('0');
    expect(screen.getByText('Computer wins')).toBeInTheDocument();
  });
});
