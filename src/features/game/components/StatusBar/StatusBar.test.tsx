import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { StatusBar } from './StatusBar';

describe('StatusBar', () => {
  it('shows whose turn it is', () => {
    const { store } = renderGame(<StatusBar />);
    expect(screen.getByTestId('status-text')).toHaveTextContent('X to move');
    act(() => {
      playMoves(store, [0]);
    });
    expect(screen.getByTestId('status-text')).toHaveTextContent('O to move');
  });

  it('shows the winner and a draw', () => {
    const { store } = renderGame(<StatusBar />);
    act(() => {
      playMoves(store, [0, 3, 1, 4, 2]);
    });
    expect(screen.getByTestId('status-text')).toHaveTextContent('X wins');
    act(() => {
      store.getState().restart();
      playMoves(store, [0, 1, 2, 4, 3, 5, 7, 6, 8]);
    });
    expect(screen.getByTestId('status-text')).toHaveTextContent('Draw');
    expect(screen.queryByTestId('turn-indicator')).not.toBeInTheDocument();
  });
});
