import { describe, expect, it } from 'vitest';

import { createGame, replay } from '../game/game';
import type { GameState, Player } from '../game/types';
import {
  createSearchCache,
  findBestMove,
  findBestMoveMinimax,
  MOVE_ORDER,
  WIN_SCORE,
} from './search';

function turnOf(state: GameState): Player {
  if (state.status.kind !== 'in-progress') throw new Error('game over');
  return state.status.turn;
}

describe('findBestMove', () => {
  it('opens in the centre and values the empty board as a draw', () => {
    const result = findBestMove(createGame('X').board, 'X');
    expect(result.move).toBe(4);
    expect(result.score).toBe(0);
  });

  it('takes an immediate win', () => {
    // X X . / O O . / . . .  with X to move: 2 wins now.
    const game = replay([0, 3, 1, 4], 'X');
    const result = findBestMove(game.board, 'X');
    expect(result.move).toBe(2);
    expect(result.score).toBe(WIN_SCORE + 4);
  });

  it('prefers winning now over blocking', () => {
    // O can win at 5 or must otherwise block X at 2.
    const game = replay([0, 3, 1, 4, 8], 'X');
    expect(findBestMove(game.board, 'O').move).toBe(5);
  });

  it('blocks an immediate loss', () => {
    // X X . / . O . / . . .  with O to move: must block at 2.
    const game = replay([0, 4, 1], 'X');
    expect(findBestMove(game.board, 'O').move).toBe(2);
  });

  it('answers a corner opening with the centre', () => {
    expect(findBestMove(replay([0], 'X').board, 'O').move).toBe(4);
  });

  it('agrees with plain minimax on the value of every early position', () => {
    for (const first of MOVE_ORDER) {
      const game = replay([first], 'X');
      expect(findBestMove(game.board, 'O').score).toBe(findBestMoveMinimax(game.board, 'O').score);
    }
  });

  it('visits far fewer nodes than plain minimax, and fewer still with a warm cache', () => {
    const board = createGame('X').board;
    const minimax = findBestMoveMinimax(board, 'X');
    const cold = findBestMove(board, 'X');
    const cache = createSearchCache();
    findBestMove(board, 'X', cache);
    const warm = findBestMove(board, 'X', cache);

    // Reported in the PR and ADR 0009.
    console.info(
      `Nodes from the empty board: minimax ${String(minimax.stats.nodes)}, ` +
        `alpha-beta ${String(cold.stats.nodes)} (${String(cold.stats.cutoffs)} cutoffs, ` +
        `${String(cold.stats.cacheHits)} cache hits), warm cache ${String(warm.stats.nodes)}`,
    );
    expect(minimax.stats.nodes).toBe(549_945);
    expect(cold.stats.nodes).toBeLessThan(minimax.stats.nodes / 50);
    expect(warm.stats.nodes).toBeLessThan(cold.stats.nodes);
    expect(cold.move).toBe(minimax.move);
  });

  it('finds a winning move that is not first in search order', () => {
    // X X on the bottom row, O on 0 and 4: X wins at 8, after 2 in search order.
    const game = replay([6, 0, 7, 4], 'X');
    expect(findBestMoveMinimax(game.board, 'X').move).toBe(8);
    expect(findBestMove(game.board, 'X').move).toBe(8);
  });

  it('refuses to search a finished game', () => {
    const won = replay([0, 3, 1, 4, 2], 'X');
    const drawn = replay([0, 1, 2, 4, 3, 5, 7, 6, 8], 'X');
    expect(() => findBestMove(won.board, 'O')).toThrow(RangeError);
    expect(() => findBestMove(drawn.board, 'O')).toThrow(RangeError);
    expect(() => findBestMoveMinimax(won.board, 'O')).toThrow(RangeError);
  });

  it('never loses against any sequence of opponent moves', () => {
    const cache = createSearchCache();
    let games = 0;

    /** Explores every opponent reply; the AI answers each with its best move. */
    function explore(state: GameState, ai: Player): void {
      if (state.status.kind === 'won') {
        expect(state.status.winner).toBe(ai);
        games += 1;
        return;
      }
      if (state.status.kind === 'draw') {
        games += 1;
        return;
      }
      const turn = turnOf(state);
      if (turn === ai) {
        explore(
          replay([...state.moves, findBestMove(state.board, ai, cache).move], state.firstPlayer),
          ai,
        );
        return;
      }
      for (const cell of MOVE_ORDER) {
        if (state.board[cell] === null)
          explore(replay([...state.moves, cell], state.firstPlayer), ai);
      }
    }

    explore(createGame('X'), 'X'); // AI moves first
    explore(createGame('X'), 'O'); // AI moves second
    expect(games).toBeGreaterThan(0);
    console.info(`Unbeatable AI checked against ${String(games)} complete opponent lines`);
  });
});
