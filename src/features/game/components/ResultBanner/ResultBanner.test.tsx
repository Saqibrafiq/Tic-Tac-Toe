import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { Board } from '../Board/Board';
import { ResultBanner } from './ResultBanner';

const X_WINS = [0, 3, 1, 4, 2];
const DRAW = [0, 1, 2, 4, 3, 5, 7, 6, 8];

describe('ResultBanner', () => {
  it('appears only once the game has ended', () => {
    const { store } = renderGame(<ResultBanner />);
    expect(screen.queryByTestId('result-banner')).not.toBeInTheDocument();

    playMoves(store, DRAW);

    expect(screen.getByTestId('result-banner')).toHaveAttribute('data-tone', 'draw');
    expect(screen.getByText('It’s a draw')).toBeInTheDocument();
    expect(screen.getByText('Nobody wins this one.')).toBeInTheDocument();
  });

  it('names the winner of a two-player game', () => {
    const { store } = renderGame(<ResultBanner />);
    act(() => {
      store.getState().setPlayerName('X', 'Ada');
    });
    playMoves(store, X_WINS);

    expect(screen.getByTestId('result-banner')).toHaveAttribute('data-tone', 'win');
    expect(screen.getByText('Ada wins!')).toBeInTheDocument();
  });

  it('hides again when the history goes back before the end', () => {
    const { store } = renderGame(<ResultBanner />);
    playMoves(store, X_WINS);
    act(() => {
      store.getState().jumpTo(2);
    });

    expect(screen.queryByTestId('result-banner')).not.toBeInTheDocument();
  });

  it('starts a new game and keeps keyboard focus on the board', async () => {
    const { store, user } = renderGame(
      <section>
        <Board />
        <ResultBanner />
      </section>,
    );
    playMoves(store, X_WINS);

    await user.click(screen.getByRole('button', { name: 'Play again' }));

    expect(store.getState().game.moves).toEqual([]);
    expect(screen.queryByTestId('result-banner')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'top left, empty' })).toHaveFocus();
  });
});
