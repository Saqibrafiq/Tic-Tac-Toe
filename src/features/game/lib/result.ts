import type { TFunction } from 'i18next';

import type { Difficulty } from '@/domain/ai';
import type { GameStatus, Player } from '@/domain/game';

import { type GameMode, HUMAN_PLAYER, type PlayerNames } from '../store/gameStore';
import { playerName } from './announcement';

/** How the game ended, from the point of view of the person (or people) at the screen. */
export type ResultTone = 'win' | 'loss' | 'draw';

export interface ResultSummary {
  readonly tone: ResultTone;
  /** The winner, for colouring; null for a draw. */
  readonly winner: Player | null;
  readonly title: string;
  readonly detail: string;
}

const DIFFICULTY_KEYS = {
  easy: 'game.difficulty.easy',
  medium: 'game.difficulty.medium',
  unbeatable: 'game.difficulty.unbeatable',
} as const;

/** What the result banner says when a game ends; null while it is still being played. */
export function resultSummary(
  t: TFunction,
  status: GameStatus,
  mode: GameMode,
  difficulty: Difficulty,
  names?: PlayerNames,
): ResultSummary | null {
  const vsComputer = mode === 'ai';
  switch (status.kind) {
    case 'in-progress':
      return null;
    case 'draw':
      return {
        tone: 'draw',
        winner: null,
        title: t('game.result.draw'),
        detail:
          vsComputer && difficulty === 'unbeatable'
            ? t('game.result.drawUnbeatable')
            : t('game.result.drawDetail'),
      };
    case 'won':
      if (!vsComputer) {
        return {
          tone: 'win',
          winner: status.winner,
          title: t('game.result.won', { player: playerName(t, status.winner, names) }),
          detail: t('game.result.wonDetail'),
        };
      }
      if (status.winner === HUMAN_PLAYER) {
        return {
          tone: 'win',
          winner: status.winner,
          title: t('game.result.youWon'),
          detail: t('game.result.youWonDetail', { difficulty: t(DIFFICULTY_KEYS[difficulty]) }),
        };
      }
      return {
        tone: 'loss',
        winner: status.winner,
        title: t('game.result.computerWon'),
        detail:
          difficulty === 'unbeatable'
            ? t('game.result.computerWonUnbeatable')
            : t('game.result.computerWonDetail'),
      };
  }
}
