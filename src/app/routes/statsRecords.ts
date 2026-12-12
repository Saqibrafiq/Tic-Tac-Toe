import { type GameRecord, HUMAN_PLAYER } from '@/features/game/store/gameStore';
import type { AiGame, LocalResult, Outcome } from '@/features/stats/lib/stats';

function outcomeOf(record: GameRecord): Outcome {
  if (record.result === 'draw') return 'draw';
  return record.result === HUMAN_PLAYER ? 'win' : 'loss';
}

/** Turns the game's records into the stats page's view: outcomes for the person vs. the AI. */
export function splitRecords(records: readonly GameRecord[]): {
  aiGames: AiGame[];
  localResults: LocalResult[];
} {
  return {
    aiGames: records
      .filter((record) => record.mode === 'ai')
      .map((record) => ({ outcome: outcomeOf(record), difficulty: record.difficulty })),
    localResults: records
      .filter((record) => record.mode === 'local')
      .map((record) => record.result),
  };
}
