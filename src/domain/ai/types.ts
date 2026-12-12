import type { CellIndex } from '../game/types';

export type Difficulty = 'easy' | 'medium' | 'unbeatable';

/** A source of random numbers in [0, 1). Injected so play is reproducible in tests. */
export type Random = () => number;

export interface SearchStats {
  /** Positions evaluated, including the root's children. */
  readonly nodes: number;
  /** Times alpha-beta stopped searching a position's remaining moves. */
  readonly cutoffs: number;
  /** Positions answered from the transposition table. */
  readonly cacheHits: number;
}

export interface SearchResult {
  readonly move: CellIndex;
  /** From the mover's point of view: > 0 wins, 0 draws, < 0 loses with best play. */
  readonly score: number;
  readonly stats: SearchStats;
}

export interface AiDecision {
  readonly move: CellIndex;
  /** How the move was found: a full search or a random pick (Easy, or Medium's mistakes). */
  readonly source: 'search' | 'random';
  readonly stats: SearchStats;
}
