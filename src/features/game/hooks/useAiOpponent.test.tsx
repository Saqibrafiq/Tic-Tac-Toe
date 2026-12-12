import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ChooseAiMove } from '../ai/aiOpponentContext';
import { AiOpponentProvider } from '../ai/AiOpponentProvider';
import { GamePage } from '../components/GamePage/GamePage';
import { renderGame } from '../test/renderGame';

vi.mock('../lib/celebrate', () => ({ celebrate: vi.fn(() => Promise.resolve()) }));

const NO_STATS = { nodes: 0, cutoffs: 0, cacheHits: 0 };

function renderVsComputer(chooseMove: ChooseAiMove) {
  const result = renderGame(
    <AiOpponentProvider chooseMove={chooseMove} thinkingDelayMs={0}>
      <GamePage />
    </AiOpponentProvider>,
  );
  act(() => {
    result.store.getState().setMode('ai');
  });
  return result;
}

describe('useAiOpponent', () => {
  it('asks for the computer’s move after yours and plays it', async () => {
    const chooseMove = vi.fn<ChooseAiMove>(() => Promise.resolve({ move: 0, stats: NO_STATS }));
    const { store, user } = renderVsComputer(chooseMove);

    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    await waitFor(() => {
      expect(store.getState().game.moves).toEqual([4, 0]);
    });
    expect(chooseMove).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ moves: [4], firstPlayer: 'X', difficulty: 'medium' }),
    );
    expect(screen.getByRole('status')).toHaveTextContent('Computer played top left. Your move.');
  });

  it('shows that the computer is thinking and blocks the board meanwhile', async () => {
    let answer: (move: { move: 0; stats: typeof NO_STATS }) => void = () => undefined;
    const pending = new Promise<{ move: 0; stats: typeof NO_STATS }>((resolve) => {
      answer = resolve;
    });
    const { store, user } = renderVsComputer(() => pending);

    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    expect(screen.getByTestId('status-text')).toHaveTextContent('Computer is thinking…');
    expect(screen.getByTestId('status-text')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'top left, empty' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'top left, empty' }));
    expect(store.getState().game.moves).toEqual([4]);

    answer({ move: 0, stats: NO_STATS });
    await waitFor(() => {
      expect(screen.getByTestId('status-text')).toHaveTextContent('Your move');
    });
  });

  it('plays first when the computer starts', async () => {
    const chooseMove = vi.fn<ChooseAiMove>(() => Promise.resolve({ move: 4, stats: NO_STATS }));
    const { store } = renderVsComputer(chooseMove);
    act(() => {
      store.getState().setFirstPlayer('O');
    });
    await waitFor(() => {
      expect(store.getState().game.moves).toEqual([4]);
    });
  });

  it('falls back to the main thread if the worker fails', async () => {
    const { store, user } = renderVsComputer(() => Promise.reject(new Error('worker crashed')));
    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    await waitFor(() => {
      expect(store.getState().game.moves).toHaveLength(2);
    });
  });

  it('drops an answer that arrives after a new game started', async () => {
    let answer: (move: { move: 0; stats: typeof NO_STATS }) => void = () => undefined;
    const { store, user } = renderVsComputer(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    );
    await user.click(screen.getByRole('button', { name: 'center, empty' }));
    act(() => {
      store.getState().restart();
    });
    answer({ move: 0, stats: NO_STATS });
    await act(async () => {
      await Promise.resolve();
    });
    expect(store.getState().game.moves).toEqual([]);
  });

  it('computes on the main thread when no worker is provided', async () => {
    const { store, user } = renderGame(<GamePage />);
    act(() => {
      store.getState().setMode('ai');
      store.getState().setDifficulty('unbeatable');
    });
    await user.click(screen.getByRole('button', { name: 'top left, empty' }));
    await waitFor(
      () => {
        expect(store.getState().game.moves).toEqual([0, 4]);
      },
      { timeout: 2000 },
    );
  });
});
