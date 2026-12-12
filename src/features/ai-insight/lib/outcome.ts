import { type SearchTreeNode, WIN_SCORE } from '@/domain/ai';

export type Outcome = 'win' | 'draw' | 'loss' | 'pruned';

export interface NodeOutcome {
  readonly outcome: Outcome;
  /** Moves until the game ends with best play (0 for draws and pruned branches). */
  readonly moves: number;
  readonly bound: SearchTreeNode['bound'];
}

function emptyCells(node: SearchTreeNode) {
  return node.board.filter((cell) => cell === null).length;
}

/**
 * Turns a search score into words. Scores are WIN_SCORE plus the empty cells left when the game
 * ends, so the number of moves until then can be read back from the score.
 */
export function describeOutcome(node: SearchTreeNode): NodeOutcome {
  if (node.score === null) return { outcome: 'pruned', moves: 0, bound: null };
  if (node.score === 0) return { outcome: 'draw', moves: 0, bound: node.bound };
  const emptyAtEnd = Math.abs(node.score) - WIN_SCORE;
  return {
    outcome: node.score > 0 ? 'win' : 'loss',
    moves: emptyCells(node) - emptyAtEnd,
    bound: node.bound,
  };
}
