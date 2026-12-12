import type { Player } from '@/domain/game';
import type { InsightPosition } from '@/features/ai-insight/hooks/useSearchTree';
import { decodePosition, encodeMoves } from '@/features/ai-insight/lib/positionParam';

/** The /insight URL: `?moves=402&first=O`. Defaults (no moves, X first) are left out. */
export interface InsightSearch {
  readonly moves?: string;
  readonly first?: Player;
}

export function toInsightSearch({ moves, firstPlayer }: InsightPosition): InsightSearch {
  return {
    ...(moves.length > 0 ? { moves: encodeMoves(moves) } : {}),
    ...(firstPlayer === 'O' ? { first: firstPlayer } : {}),
  };
}

export function fromInsightSearch(search: InsightSearch): InsightPosition {
  return decodePosition(search.moves, search.first);
}

/** Route search validation: anything illegal in the URL becomes the empty board. */
export function validateInsightSearch(search: Record<string, unknown>): InsightSearch {
  return toInsightSearch(decodePosition(search['moves'], search['first']));
}
