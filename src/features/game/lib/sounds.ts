import type { GameState, Player } from '@/domain/game';
import type { SoundEffect } from '@/shared/lib/sound';

import { type GameEvent, type GameMode, HUMAN_PLAYER } from '../store/gameStore';

/** The sound after `player` moved: their tone, or the result once the game has ended. */
function soundAfterMove(player: Player, { status }: GameState, mode: GameMode): SoundEffect {
  switch (status.kind) {
    case 'won':
      return mode === 'ai' && status.winner !== HUMAN_PLAYER ? 'loss' : 'win';
    case 'draw':
      return 'draw';
    case 'in-progress':
      return player === 'X' ? 'move-x' : 'move-o';
  }
}

/** Which sound a game event makes, if any. Navigating history is silent. */
export function soundFor(
  event: GameEvent,
  { game, mode }: { game: GameState; mode: GameMode },
): SoundEffect | null {
  switch (event.type) {
    case 'rejected':
      return 'invalid';
    case 'played':
      return soundAfterMove(event.player, game, mode);
    case 'undo':
    case 'redo':
    case 'jump':
    case 'restart':
      return null;
  }
}
