import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { AiGame } from '../../lib/stats';
import { StatsPage } from './StatsPage';

const GAMES: AiGame[] = [
  { outcome: 'win', difficulty: 'easy' },
  { outcome: 'win', difficulty: 'easy' },
  { outcome: 'loss', difficulty: 'unbeatable' },
  { outcome: 'draw', difficulty: 'unbeatable' },
  { outcome: 'draw', difficulty: null },
];

function tile(group: string, label: string) {
  const list = screen.getByRole('group', { name: group });
  const term = within(list).getByText(label);
  return term.nextElementSibling ?? term.previousElementSibling;
}

describe('StatsPage', () => {
  it('shows an empty state with the app’s action when there are no games', () => {
    render(
      <StatsPage
        aiGames={[]}
        localResults={[]}
        onReset={vi.fn()}
        emptyAction={<a href="/play">Play a game</a>}
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Stats' })).toBeInTheDocument();
    expect(screen.getByText(/No finished games yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Play a game' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reset stats' })).not.toBeInTheDocument();
  });

  it('summarises games against the computer', () => {
    render(<StatsPage aiGames={GAMES} localResults={[]} onReset={vi.fn()} />);
    expect(tile('Against the computer', 'Games')).toHaveTextContent('5');
    expect(tile('Against the computer', 'Win rate')).toHaveTextContent('40%');
    expect(tile('Against the computer', 'Current streak')).toHaveTextContent('2 draws');
    expect(tile('Against the computer', 'Best win streak')).toHaveTextContent('2 wins');
  });

  it('breaks results down by difficulty, with older games in their own row', () => {
    render(<StatsPage aiGames={GAMES} localResults={[]} onReset={vi.fn()} />);
    const table = screen.getByRole('table', { name: 'Results by difficulty' });
    const rows = within(table).getAllByRole('row');
    expect(rows.map((row) => row.textContent)).toEqual([
      'DifficultyGamesWinsLossesDrawsWin rate',
      'Easy2200100%',
      'Medium0000–',
      'Unbeatable20110%',
      'Earlier games10010%',
      'All521240%',
    ]);
  });

  it('shows two-player totals and no streak before any game against the computer', () => {
    render(<StatsPage aiGames={[]} localResults={['X', 'O', 'X', 'draw']} onReset={vi.fn()} />);
    expect(tile('Two players', 'X wins')).toHaveTextContent('2');
    expect(tile('Two players', 'O wins')).toHaveTextContent('1');
    expect(tile('Two players', 'Draws')).toHaveTextContent('1');
    expect(tile('Against the computer', 'Current streak')).toHaveTextContent('None yet');
    expect(tile('Against the computer', 'Best win streak')).toHaveTextContent('None yet');
    expect(tile('Against the computer', 'Win rate')).toHaveTextContent('–');
  });

  it('resets only after confirmation', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    render(<StatsPage aiGames={GAMES} localResults={[]} onReset={onReset} />);

    await user.click(screen.getByRole('button', { name: 'Reset stats' }));
    const dialog = screen.getByRole('dialog', { name: 'Reset all stats?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(onReset).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Reset stats' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Reset stats' }),
    );
    expect(onReset).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
