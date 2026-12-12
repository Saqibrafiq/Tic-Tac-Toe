import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { Board } from './Board';

function cells() {
  return within(screen.getByRole('grid', { name: 'Game board' })).getAllByRole('button');
}

describe('Board', () => {
  it('renders a labelled 3×3 grid of empty cells', () => {
    renderGame(<Board />);
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getAllByRole('gridcell')).toHaveLength(9);
    expect(cells()[0]).toHaveAccessibleName('top left, empty');
    expect(cells()[8]).toHaveAccessibleName('bottom right, empty');
  });

  it('plays the current player’s mark on click', async () => {
    const { user, store } = renderGame(<Board />);
    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    expect(store.getState().game.board[4]).toBe('X');
    expect(screen.getByRole('button', { name: 'center, X' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('keeps one cell in the tab order and moves it with the arrow keys', async () => {
    const { user } = renderGame(<Board />);
    await user.tab();
    expect(cells()[0]).toHaveFocus();
    expect(cells().filter((cell) => cell.tabIndex === 0)).toHaveLength(1);

    await user.keyboard('{ArrowRight}{ArrowDown}');
    expect(cells()[4]).toHaveFocus();
    expect(cells()[4]).toHaveAttribute('tabindex', '0');
    expect(cells()[0]).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{End}');
    expect(cells()[5]).toHaveFocus();
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(cells()[0]).toHaveFocus();
    await user.keyboard('{Control>}{End}{/Control}');
    expect(cells()[8]).toHaveFocus();
  });

  it('plays with Enter and Space', async () => {
    const { user, store } = renderGame(<Board />);
    await user.tab();
    await user.keyboard('{Enter}{ArrowRight} ');
    expect(store.getState().game.moves).toEqual([0, 1]);
  });

  it('refuses an occupied cell without changing the board', async () => {
    const { user, store } = renderGame(<Board />);
    await user.click(screen.getByRole('button', { name: 'top left, empty' }));
    await user.click(screen.getByRole('button', { name: 'top left, X' }));
    expect(store.getState().game.moves).toEqual([0]);
    expect(store.getState().lastEvent).toMatchObject({ type: 'rejected', reason: 'occupied' });
  });

  it('labels winning cells and draws the line after a win', async () => {
    const { store, findByTestId } = renderGame(<Board />);
    playMoves(store, [0, 3, 1, 4, 2]);
    expect(await findByTestId('winning-line')).toBeInTheDocument();
    expect(cells()[0]).toHaveAccessibleName('top left, X, winning line');
    expect(cells()[3]).toHaveAccessibleName('middle left, O');
    expect(cells()[5]).toHaveAttribute('aria-disabled', 'true');
  });
});
