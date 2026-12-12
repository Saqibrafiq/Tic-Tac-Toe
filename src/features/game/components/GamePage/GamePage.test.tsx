import { act, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { playSound } from '@/shared/lib/sound';
import { usePreferences } from '@/shared/preferences/preferences';

import { celebrate } from '../../lib/celebrate';
import { playMoves, renderGame } from '../../test/renderGame';
import { GamePage } from './GamePage';

vi.mock('../../lib/celebrate', () => ({ celebrate: vi.fn(() => Promise.resolve()) }));
vi.mock('@/shared/lib/sound', () => ({ playSound: vi.fn() }));

describe('GamePage', () => {
  beforeEach(() => {
    vi.mocked(celebrate).mockClear();
    vi.mocked(playSound).mockClear();
  });

  it('renders the title, board, controls, score and history', () => {
    renderGame(<GamePage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Tic-Tac-Toe Lab' })).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: 'Game board' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Game controls' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Score' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Moves' })).toBeInTheDocument();
  });

  it('announces each move in a polite live region', async () => {
    const { user } = renderGame(<GamePage />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    expect(status).toHaveTextContent('X played center. O to move.');

    await user.click(screen.getByRole('button', { name: 'center, X' }));
    expect(status).toHaveTextContent('center is already taken.');
  });

  it('supports undo, redo and new-game shortcuts', async () => {
    const { store, user } = renderGame(<GamePage />);
    playMoves(store, [0, 4]);

    await user.keyboard('{Control>}z{/Control}');
    expect(store.getState().game.cursor).toBe(1);
    await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');
    expect(store.getState().game.cursor).toBe(2);
    await user.keyboard('{Meta>}z{/Meta}');
    expect(store.getState().game.cursor).toBe(1);
    await user.keyboard('{Control>}y{/Control}');
    expect(store.getState().game.cursor).toBe(2);

    await user.keyboard('{Control>}{Alt>}z{/Alt}{/Control}');
    await user.keyboard('{Control>}x{/Control}');
    expect(store.getState().game.cursor).toBe(2);

    await user.keyboard('r');
    expect(store.getState().game.moves).toEqual([]);
  });

  it('ignores shortcuts while typing in a field', async () => {
    const { store, user } = renderGame(
      <>
        <GamePage />
        <input aria-label="Notes" />
      </>,
    );
    playMoves(store, [0]);
    await user.click(screen.getByRole('textbox', { name: 'Notes' }));
    await user.keyboard('r');
    expect(store.getState().game.moves).toEqual([0]);
  });

  it('does not celebrate the computer’s win', () => {
    const { store } = renderGame(<GamePage />);
    act(() => {
      store.getState().setMode('ai');
      store.getState().setFirstPlayer('O');
    });
    // O (computer) 0, X 3, O 1, X 4, O 2: the computer completes the top row.
    act(() => {
      store.getState().playAi(0, 0);
      store.getState().play(3);
      store.getState().playAi(1, 2);
      store.getState().play(4);
      store.getState().playAi(2, 4);
    });
    expect(store.getState().game.status).toMatchObject({ kind: 'won', winner: 'O' });
    expect(celebrate).not.toHaveBeenCalled();
  });

  it('celebrates a winning move but not a restored or revisited win', () => {
    const { store } = renderGame(<GamePage />);
    playMoves(store, [0, 3, 1, 4, 2]);
    expect(celebrate).toHaveBeenCalledExactlyOnceWith('X');

    act(() => {
      store.getState().undo();
      store.getState().redo();
    });
    expect(celebrate).toHaveBeenCalledOnce();
  });

  it('does not celebrate when motion is reduced', () => {
    usePreferences.getState().setMotion('reduce');
    const { store } = renderGame(<GamePage />);
    playMoves(store, [0, 3, 1, 4, 2]);
    expect(celebrate).not.toHaveBeenCalled();
  });

  it('does not replay the last event when the page mounts again', () => {
    const { store, unmount } = renderGame(<GamePage />);
    playMoves(store, [0, 3, 1, 4, 2]);
    unmount();
    renderGame(<GamePage />, store);
    expect(celebrate).toHaveBeenCalledOnce();
  });

  it('plays sounds only when sound is switched on', () => {
    const { store } = renderGame(<GamePage />);
    playMoves(store, [4]);
    expect(playSound).not.toHaveBeenCalled();

    act(() => {
      usePreferences.getState().setSound(true);
    });
    playMoves(store, [0, 0]);
    expect(vi.mocked(playSound).mock.calls).toEqual([['move-o'], ['invalid']]);
  });
});

describe('GamePage with AI Insight', () => {
  it('has no Insight toggle unless the app provides the panel', () => {
    renderGame(<GamePage />);
    expect(screen.queryByRole('button', { name: 'Show AI Insight' })).not.toBeInTheDocument();
  });

  it('shows the panel for the current position on demand', async () => {
    const renderInsight = vi.fn((position: { moves: readonly number[] }) => (
      <p>Insight for {position.moves.join(',') || 'start'}</p>
    ));
    const { store, user } = renderGame(<GamePage renderInsight={renderInsight} />);
    playMoves(store, [4, 0]);
    act(() => {
      store.getState().undo();
    });

    const toggle = screen.getByRole('button', { name: 'Show AI Insight' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(renderInsight).not.toHaveBeenCalled();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Insight for 4')).toBeInTheDocument();
    expect(renderInsight).toHaveBeenLastCalledWith({ moves: [4], firstPlayer: 'X' });

    await user.click(screen.getByRole('button', { name: 'Hide AI Insight' }));
    expect(screen.queryByText('Insight for 4')).not.toBeInTheDocument();
  });
});
