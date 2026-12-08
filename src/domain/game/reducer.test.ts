import { describe, expect, it } from 'vitest';

import { createGame, jumpTo, play, redo, replay, undo } from './game';
import { type GameAction, gameReducer } from './reducer';

describe('gameReducer', () => {
  const game = replay([0, 4, 8]);

  it('delegates each action to the engine', () => {
    expect(gameReducer(createGame(), { type: 'play', cell: 4 })).toEqual(play(createGame(), 4));
    expect(gameReducer(game, { type: 'undo' })).toEqual(undo(game));
    expect(gameReducer(undo(game), { type: 'redo' })).toEqual(redo(undo(game)));
    expect(gameReducer(game, { type: 'jump', cursor: 1 })).toEqual(jumpTo(game, 1));
  });

  it('restarts with the same first player unless told otherwise', () => {
    const oStarts = replay([0], 'O');

    expect(gameReducer(oStarts, { type: 'restart' })).toEqual(createGame('O'));
    expect(gameReducer(oStarts, { type: 'restart', firstPlayer: 'X' })).toEqual(createGame('X'));
  });

  it('throws on an unknown action from untyped input', () => {
    const bogus = { type: 'teleport' } as unknown as GameAction;

    expect(() => gameReducer(game, bogus)).toThrow('Unhandled game action: {"type":"teleport"}');
  });
});
