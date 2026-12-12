import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { CellIndex, Player } from '@/domain/game';

import type { InsightPosition } from '../../hooks/useSearchTree';
import { AnalysisPage } from './AnalysisPage';

function Harness({
  initial,
  onChange,
}: {
  initial: InsightPosition;
  onChange: (position: InsightPosition) => void;
}) {
  const [position, setPosition] = useState(initial);
  return (
    <AnalysisPage
      position={position}
      onPositionChange={(next) => {
        onChange(next);
        setPosition(next);
      }}
    />
  );
}

function renderPage(moves: CellIndex[] = [], firstPlayer: Player = 'X') {
  const user = userEvent.setup();
  const onChange = vi.fn<(position: InsightPosition) => void>();
  render(<Harness initial={{ moves, firstPlayer }} onChange={onChange} />);
  return { user, onChange };
}

describe('AnalysisPage', () => {
  it('plays moves for both sides and searches the new position', async () => {
    const { user, onChange } = renderPage();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Analyse a position' }),
    ).toBeInTheDocument();
    expect(screen.getByText('X to move')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    await user.click(screen.getByRole('button', { name: 'top left, empty' }));
    expect(onChange).toHaveBeenLastCalledWith({ firstPlayer: 'X', moves: [4, 0] });
    expect(screen.getByRole('button', { name: 'center, X' })).toBeDisabled();
    expect(screen.getByText('X to move')).toBeInTheDocument();
    expect(await screen.findByRole('tree', { name: 'Search tree' })).toBeInTheDocument();
  });

  it('undoes and clears moves', async () => {
    const { user, onChange } = renderPage([4, 0, 2]);
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onChange).toHaveBeenLastCalledWith({ firstPlayer: 'X', moves: [4, 0] });
    await user.click(screen.getByRole('button', { name: 'Clear board' }));
    expect(onChange).toHaveBeenLastCalledWith({ firstPlayer: 'X', moves: [] });
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  it('swaps who moved first', async () => {
    const { user, onChange } = renderPage([4]);
    await user.click(screen.getByRole('radio', { name: 'O' }));
    expect(onChange).toHaveBeenLastCalledWith({ firstPlayer: 'O', moves: [4] });
    expect(screen.getByRole('button', { name: 'center, O' })).toBeInTheDocument();
  });

  it('shows a finished game and locks the board', () => {
    renderPage([0, 3, 1, 4, 2]);
    expect(screen.getByText('X wins')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'top left, X, winning line' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'bottom right, empty' })).toBeDisabled();
  });

  it('reports a draw', () => {
    renderPage([0, 1, 2, 4, 3, 5, 7, 6, 8]);
    expect(screen.getByText('Draw')).toBeInTheDocument();
  });
});
