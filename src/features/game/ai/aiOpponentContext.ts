import { createContext } from 'react';

import type { AiRequest, SearchStats } from '@/domain/ai';
import type { CellIndex } from '@/domain/game';

export interface AiMoveResponse {
  readonly move: CellIndex;
  readonly stats: SearchStats;
}

/** Asks for the computer's move. The app supplies a Web Worker; this feature does not know. */
export type ChooseAiMove = (request: AiRequest) => Promise<AiMoveResponse>;

export interface AiOpponent {
  readonly chooseMove: ChooseAiMove;
  /** Minimum time before the computer moves, so its reply does not feel instant. */
  readonly thinkingDelayMs: number;
}

export const AI_THINKING_DELAY_MS = 450;

/**
 * Computes on the main thread. Used when no worker is provided and if the worker fails. The
 * search code is loaded on demand so it stays out of the entry bundle.
 */
export const chooseMoveOnMainThread: ChooseAiMove = async (request) => {
  const { decideMove } = await import('@/domain/ai');
  return decideMove(request);
};

export const AiOpponentContext = createContext<AiOpponent>({
  chooseMove: chooseMoveOnMainThread,
  thinkingDelayMs: AI_THINKING_DELAY_MS,
});
