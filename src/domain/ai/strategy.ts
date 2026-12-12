import { replay } from '../game/game';
import type { GameState, Player } from '../game/types';
import { createRandom, pickRandom } from './random';
import { createSearchCache, findBestMove, orderedMoves, type SearchCache } from './search';
import type { AiDecision, Difficulty, Random, SearchStats } from './types';

/** Medium plays the best move this often and a random legal move otherwise. */
export const MEDIUM_BEST_MOVE_CHANCE = 0.6;

const NO_SEARCH: SearchStats = { nodes: 0, cutoffs: 0, cacheHits: 0 };

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'unbeatable'];

function randomDecision(state: GameState, random: Random): AiDecision {
  return {
    move: pickRandom(orderedMoves(state.board), random),
    source: 'random',
    stats: NO_SEARCH,
  };
}

function searchDecision(state: GameState, turn: GameState['firstPlayer'], cache: SearchCache) {
  const { move, stats } = findBestMove(state.board, turn, cache);
  return { move, source: 'search', stats } satisfies AiDecision;
}

/**
 * Chooses the AI's move for the player whose turn it is.
 * - Easy: a random legal move.
 * - Medium: the best move with probability MEDIUM_BEST_MOVE_CHANCE, otherwise random.
 * - Unbeatable: perfect play; it can only win or draw.
 * @throws {RangeError} if the game is over.
 */
export function chooseMove(
  state: GameState,
  difficulty: Difficulty,
  random: Random,
  cache: SearchCache = createSearchCache(),
): AiDecision {
  if (state.status.kind !== 'in-progress') {
    throw new RangeError('Cannot choose a move in a finished game');
  }
  const { turn } = state.status;
  switch (difficulty) {
    case 'easy':
      return randomDecision(state, random);
    case 'medium':
      return random() < MEDIUM_BEST_MOVE_CHANCE
        ? searchDecision(state, turn, cache)
        : randomDecision(state, random);
    case 'unbeatable':
      return searchDecision(state, turn, cache);
  }
}

/** A serialisable request for the computer's move, as sent to the AI worker. */
export interface AiRequest {
  readonly moves: readonly number[];
  readonly firstPlayer: Player;
  readonly difficulty: Difficulty;
  /** Seeds the random choices, so a request always gets the same answer. */
  readonly seed: number;
}

/**
 * Rebuilds the game from `request.moves` (validating every move) and chooses the next move.
 * @throws {InvalidMoveError} for an illegal move list; {RangeError} if the game is over.
 */
export function decideMove(request: AiRequest, cache?: SearchCache): AiDecision {
  return chooseMove(
    replay(request.moves, request.firstPlayer),
    request.difficulty,
    createRandom(request.seed),
    cache,
  );
}
