import i18next from 'i18next';
import { describe, expect, it } from 'vitest';

import { createGame, replay } from '@/domain/game';

import { resultSummary } from './result';

const t = i18next.t.bind(i18next);
const X_WINS = replay([0, 3, 1, 4, 2], 'X').status;
const O_WINS = replay([3, 0, 4, 1, 8, 2], 'X').status;
const DRAW = replay([0, 1, 2, 4, 3, 5, 7, 6, 8], 'X').status;

describe('resultSummary', () => {
  it('says nothing while the game is being played', () => {
    expect(resultSummary(t, createGame('X').status, 'local', 'medium')).toBeNull();
  });

  it('names the winner of a two-player game', () => {
    expect(resultSummary(t, O_WINS, 'local', 'medium', { X: 'Ada', O: 'Grace' })).toEqual({
      tone: 'win',
      winner: 'O',
      title: 'Grace wins!',
      detail: 'Three in a row. Well played.',
    });
    expect(resultSummary(t, X_WINS, 'local', 'medium')?.title).toBe('X wins!');
  });

  it('celebrates beating the computer, naming the level', () => {
    expect(resultSummary(t, X_WINS, 'ai', 'medium')).toMatchObject({
      tone: 'win',
      title: 'You win!',
      detail: 'You beat the computer on Medium.',
    });
  });

  it('makes a loss clear, and explains that Unbeatable cannot be beaten', () => {
    expect(resultSummary(t, O_WINS, 'ai', 'easy')).toMatchObject({
      tone: 'loss',
      winner: 'O',
      title: 'The computer wins',
      detail: 'It got three in a row. Have another go.',
    });
    expect(resultSummary(t, O_WINS, 'ai', 'unbeatable')?.detail).toBe(
      'Unbeatable never loses: the best you can get is a draw.',
    );
  });

  it('makes a draw clear, and praises one against Unbeatable', () => {
    expect(resultSummary(t, DRAW, 'local', 'unbeatable')).toEqual({
      tone: 'draw',
      winner: null,
      title: 'It’s a draw',
      detail: 'Nobody wins this one.',
    });
    expect(resultSummary(t, DRAW, 'ai', 'unbeatable')?.detail).toBe(
      'A draw is the best result against Unbeatable. Well played.',
    );
  });
});
