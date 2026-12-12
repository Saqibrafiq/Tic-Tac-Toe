import { use, useEffect } from 'react';

import { AiOpponentContext, chooseMoveOnMainThread } from '../ai/aiOpponentContext';
import { selectIsAiTurn } from '../store/gameStore';
import { useGameStore } from '../store/useGameStore';

const SEED_RANGE = 2 ** 32;

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/**
 * Plays the computer's move whenever it is its turn. The answer is dropped if the game changed
 * meanwhile (undo, new game, mode switch); if the worker fails, the move is computed here instead.
 */
export function useAiOpponent() {
  const { chooseMove, thinkingDelayMs } = use(AiOpponentContext);
  const isAiTurn = useGameStore(selectIsAiTurn);
  const game = useGameStore((state) => state.game);
  const difficulty = useGameStore((state) => state.difficulty);
  const playAi = useGameStore((state) => state.playAi);

  useEffect(() => {
    if (!isAiTurn) return;
    let cancelled = false;
    const request = {
      moves: game.moves.slice(0, game.cursor),
      firstPlayer: game.firstPlayer,
      difficulty,
      seed: Math.floor(Math.random() * SEED_RANGE),
    };
    const decision = chooseMove(request).catch(() => chooseMoveOnMainThread(request));

    void Promise.all([decision, wait(thinkingDelayMs)]).then(([{ move }]) => {
      if (!cancelled) playAi(move, game.cursor);
    });
    return () => {
      cancelled = true;
    };
  }, [isAiTurn, game, difficulty, chooseMove, thinkingDelayMs, playAi]);
}
