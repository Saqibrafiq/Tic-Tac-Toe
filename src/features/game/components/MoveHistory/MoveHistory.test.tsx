import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { playMoves, renderGame } from '../../test/renderGame';
import { MoveHistory } from './MoveHistory';

describe('MoveHistory', () => {
  it('shows an empty state before the first move', () => {
    renderGame(<MoveHistory />);
    expect(screen.getByText('No moves yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Game start/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
  });

  it('lists moves, marks the current one and jumps when one is chosen', async () => {
    const { store, user } = renderGame(<MoveHistory />);
    playMoves(store, [4, 0, 8]);
    const third = await screen.findByRole('button', { name: /X bottom right/ });
    expect(third).toHaveAttribute('aria-current', 'step');

    await user.click(screen.getByRole('button', { name: /X center/ }));
    expect(store.getState().game.cursor).toBe(1);
    expect(screen.getByRole('button', { name: /X center/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByRole('button', { name: /X bottom right/ })).toHaveAccessibleName(
      '3X bottom right (undone)',
    );

    await user.click(screen.getByRole('button', { name: /Game start/ }));
    expect(store.getState().game.cursor).toBe(0);
  });
});
