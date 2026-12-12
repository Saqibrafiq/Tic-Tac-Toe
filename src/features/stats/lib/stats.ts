import type { Difficulty } from '@/domain/ai';
import type { Player } from '@/domain/game';

/** A game against the computer, from the person's side. */
export type Outcome = 'win' | 'loss' | 'draw';

export interface AiGame {
  readonly outcome: Outcome;
  /** Null for games saved before the difficulty was recorded. */
  readonly difficulty: Difficulty | null;
}

/** A two-player game's result. */
export type LocalResult = Player | 'draw';

export interface Tally {
  readonly games: number;
  readonly wins: number;
  readonly losses: number;
  readonly draws: number;
}

export interface Streak {
  readonly outcome: Outcome;
  readonly length: number;
}

export interface Streaks {
  /** The run of identical outcomes the most recent game belongs to; null with no games. */
  readonly current: Streak | null;
  /** The longest run of wins. */
  readonly bestWin: number;
}

export function tally(outcomes: readonly Outcome[]): Tally {
  const count = (outcome: Outcome) => outcomes.filter((each) => each === outcome).length;
  return {
    games: outcomes.length,
    wins: count('win'),
    losses: count('loss'),
    draws: count('draw'),
  };
}

/** Share of games won, 0 to 1; null before any game. */
export function winRate({ games, wins }: Tally): number | null {
  return games === 0 ? null : wins / games;
}

/** Outcomes in the order they were played (oldest first). */
export function streaks(outcomes: readonly Outcome[]): Streaks {
  return outcomes.reduce<Streaks>(
    ({ current, bestWin }, outcome) => {
      const length = current?.outcome === outcome ? current.length + 1 : 1;
      return {
        current: { outcome, length },
        bestWin: outcome === 'win' ? Math.max(bestWin, length) : bestWin,
      };
    },
    { current: null, bestWin: 0 },
  );
}

/** One row per difficulty that has games; games without a difficulty are grouped last. */
export function tallyByDifficulty(
  games: readonly AiGame[],
  difficulties: readonly Difficulty[],
): { readonly difficulty: Difficulty | null; readonly tally: Tally }[] {
  const rows = [...difficulties, null].map((difficulty) => ({
    difficulty,
    tally: tally(
      games.filter((game) => game.difficulty === difficulty).map((game) => game.outcome),
    ),
  }));
  // Always show the known difficulties, so the table's shape is stable; hide an empty "unknown".
  return rows.filter((row) => row.difficulty !== null || row.tally.games > 0);
}

export function tallyLocal(results: readonly LocalResult[]) {
  return {
    X: results.filter((result) => result === 'X').length,
    O: results.filter((result) => result === 'O').length,
    draw: results.filter((result) => result === 'draw').length,
  };
}
