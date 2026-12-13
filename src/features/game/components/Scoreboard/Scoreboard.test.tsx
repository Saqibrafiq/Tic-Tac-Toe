import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { Scoreboard } from './Scoreboard';

/** The number a label belongs to (each <dt> is followed by its <dd>). */
function scoreFor(label: string) {
  return screen.getByText(label).nextElementSibling;
}

describe('Scoreboard', () => {
  it('counts wins and draws, including the game just finished', async () => {
    const { store } = renderGame(<Scoreboard />);
    expect(scoreFor('X wins')).toHaveTextContent('0');

    playMoves(store, [0, 3, 1, 4, 2]);
    expect(await screen.findByText('X wins')).toBeInTheDocument();
    expect(scoreFor('X wins')).toHaveTextContent('1');
    expect(scoreFor('O wins')).toHaveTextContent('0');
    expect(scoreFor('Draws')).toHaveTextContent('0');
  });
});

describe('Scoreboard against the computer', () => {
  it('labels the score as yours and the computer’s, separate from two-player games', () => {
    const { store } = renderGame(<Scoreboard />);
    playMoves(store, [0, 3, 1, 4, 2]);
    act(() => {
      store.getState().setMode('ai');
    });
    expect(scoreFor('Your wins')).toHaveTextContent('0');
    expect(screen.getByText('Computer wins')).toBeInTheDocument();
  });
});

describe('Scoreboard layout and names', () => {
  it('uses the players’ names in two-player games', () => {
    const { store } = renderGame(<Scoreboard />);
    act(() => {
      store.getState().setPlayerName('X', 'Ada');
    });

    expect(scoreFor('Ada wins')).toHaveTextContent('0');
    expect(screen.getByText('O wins')).toBeInTheDocument();
  });

  it('lays every tile out the same way, so numbers and labels line up', () => {
    renderGame(<Scoreboard />);
    const labels = screen.getAllByRole('term');

    expect(labels).toHaveLength(3);
    for (const label of labels) {
      expect(label).toHaveClass('order-last', 'min-h-[2lh]', 'line-clamp-2');
      expect(label.parentElement).toHaveClass('flex-col', 'items-center');
    }
  });
});
