import { emptyCells, findWinningLine, opponentOf, placeMark } from '../game/rules';
import type { Board, CellIndex, Player } from '../game/types';
import type { SearchResult, SearchStats } from './types';

/**
 * Base value of a win. The number of empty cells left is added, so a quicker win scores higher
 * and a slower loss scores higher. Because the score depends only on the position (not on how
 * deep the search is), positions can be cached and reused across searches.
 */
export const WIN_SCORE = 10;

/** Centre, then corners, then edges: strong moves first make alpha-beta prune earlier. */
export const MOVE_ORDER: readonly CellIndex[] = [4, 0, 2, 6, 8, 1, 3, 5, 7];

interface CacheEntry {
  readonly value: number;
  /** Whether `value` is exact or only a bound, because alpha-beta stopped early. */
  readonly bound: 'exact' | 'lower' | 'upper';
}

/** Transposition table keyed by position and player to move. Safe to share across searches. */
export type SearchCache = Map<string, CacheEntry>;

export function createSearchCache(): SearchCache {
  return new Map();
}

interface Counters {
  nodes: number;
  cutoffs: number;
  cacheHits: number;
}

function boardKey(board: Board, player: Player) {
  return board.map((cell) => cell ?? '-').join('') + player;
}

export function orderedMoves(board: Board): CellIndex[] {
  return MOVE_ORDER.filter((cell) => board[cell] === null);
}

/** The score for the player to move if the game is over, otherwise null. */
export function terminalScore(board: Board): number | null {
  const empty = emptyCells(board).length;
  // Only the previous mover can have just won, so a finished game is a loss for the player to move.
  if (findWinningLine(board)) return -(WIN_SCORE + empty);
  return empty === 0 ? 0 : null;
}

/** Negamax negates scores, which turns a draw into -0; report it as 0. */
function normalizeZero(score: number) {
  return score === 0 ? 0 : score;
}

function toStats(counters: Counters): SearchStats {
  return { ...counters };
}

/** Plain minimax (negamax form): visits every position. Kept as the baseline for alpha-beta. */
function negamax(board: Board, player: Player, counters: Counters): number {
  counters.nodes += 1;
  const terminal = terminalScore(board);
  if (terminal !== null) return terminal;

  let best = -Infinity;
  for (const cell of orderedMoves(board)) {
    best = Math.max(best, -negamax(placeMark(board, cell, player), opponentOf(player), counters));
  }
  return best;
}

/** Negamax with alpha-beta pruning and a transposition table. */
function alphaBeta(
  board: Board,
  player: Player,
  alphaIn: number,
  betaIn: number,
  cache: SearchCache,
  counters: Counters,
): number {
  counters.nodes += 1;
  let alpha = alphaIn;
  let beta = betaIn;

  const key = boardKey(board, player);
  const cached = cache.get(key);
  if (cached) {
    if (cached.bound === 'exact') {
      counters.cacheHits += 1;
      return cached.value;
    }
    if (cached.bound === 'lower') alpha = Math.max(alpha, cached.value);
    else beta = Math.min(beta, cached.value);
    if (alpha >= beta) {
      counters.cacheHits += 1;
      return cached.value;
    }
  }

  const terminal = terminalScore(board);
  if (terminal !== null) {
    cache.set(key, { value: terminal, bound: 'exact' });
    return terminal;
  }

  let best = -Infinity;
  for (const cell of orderedMoves(board)) {
    const value = -alphaBeta(
      placeMark(board, cell, player),
      opponentOf(player),
      -beta,
      -alpha,
      cache,
      counters,
    );
    best = Math.max(best, value);
    alpha = Math.max(alpha, value);
    if (alpha >= beta) {
      counters.cutoffs += 1;
      break;
    }
  }

  const bound = best <= alphaIn ? 'upper' : best >= betaIn ? 'lower' : 'exact';
  cache.set(key, { value: best, bound });
  return best;
}

/** Legal moves in search order. @throws {RangeError} if the game is already over. */
function playableMoves(board: Board): [CellIndex, ...CellIndex[]] {
  const [first, ...rest] = orderedMoves(board);
  if (first === undefined || findWinningLine(board)) {
    throw new RangeError('Cannot search a finished game');
  }
  return [first, ...rest];
}

/**
 * The best move for `player` with perfect play from both sides. Ties go to the earliest move in
 * MOVE_ORDER, so the result is deterministic.
 * @throws {RangeError} if the game is already over.
 */
export function findBestMove(
  board: Board,
  player: Player,
  cache: SearchCache = createSearchCache(),
): SearchResult {
  const [first, ...rest] = playableMoves(board);
  const counters: Counters = { nodes: 0, cutoffs: 0, cacheHits: 0 };
  const opponent = opponentOf(player);

  let bestMove = first;
  let bestScore = -alphaBeta(
    placeMark(board, first, player),
    opponent,
    -Infinity,
    Infinity,
    cache,
    counters,
  );
  for (const cell of rest) {
    // Narrow window: a later move only matters if it beats the best so far, so the opponent's
    // search may stop as soon as it proves the move is no better.
    const score = -alphaBeta(
      placeMark(board, cell, player),
      opponent,
      -Infinity,
      -bestScore,
      cache,
      counters,
    );
    if (score > bestScore) {
      bestScore = score;
      bestMove = cell;
    }
  }
  return { move: bestMove, score: normalizeZero(bestScore), stats: toStats(counters) };
}

/**
 * The same answer as findBestMove using plain minimax, without pruning or caching. Only for
 * measuring how much work alpha-beta saves.
 * @throws {RangeError} if the game is already over.
 */
export function findBestMoveMinimax(board: Board, player: Player): SearchResult {
  const [first, ...rest] = playableMoves(board);
  const counters: Counters = { nodes: 0, cutoffs: 0, cacheHits: 0 };
  const opponent = opponentOf(player);

  let bestMove = first;
  let bestScore = -negamax(placeMark(board, first, player), opponent, counters);
  for (const cell of rest) {
    const score = -negamax(placeMark(board, cell, player), opponent, counters);
    if (score > bestScore) {
      bestScore = score;
      bestMove = cell;
    }
  }
  return { move: bestMove, score: normalizeZero(bestScore), stats: toStats(counters) };
}
