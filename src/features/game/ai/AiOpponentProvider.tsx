import type { ReactNode } from 'react';

import { AI_THINKING_DELAY_MS, AiOpponentContext, type ChooseAiMove } from './aiOpponentContext';

export interface AiOpponentProviderProps {
  chooseMove: ChooseAiMove;
  thinkingDelayMs?: number;
  children: ReactNode;
}

/** Supplies how the computer chooses its moves (in the app: the AI Web Worker). */
export function AiOpponentProvider({
  chooseMove,
  thinkingDelayMs = AI_THINKING_DELAY_MS,
  children,
}: AiOpponentProviderProps) {
  return <AiOpponentContext value={{ chooseMove, thinkingDelayMs }}>{children}</AiOpponentContext>;
}
