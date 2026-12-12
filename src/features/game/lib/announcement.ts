import type { TFunction } from 'i18next';

import type { CellIndex, GameState, GameStatus, Player } from '@/domain/game';

import type { GameEvent } from '../store/gameStore';

const CELL_KEYS = [
  'game.cell.0',
  'game.cell.1',
  'game.cell.2',
  'game.cell.3',
  'game.cell.4',
  'game.cell.5',
  'game.cell.6',
  'game.cell.7',
  'game.cell.8',
] as const;

/** "Top left", "Center", … for a cell. */
export function positionName(t: TFunction, cell: CellIndex) {
  return t(CELL_KEYS[cell]);
}

export function playerName(t: TFunction, player: Player) {
  return t(`player.${player}`);
}

/** What happens next: whose turn it is, or how the game ended. */
function outcome(t: TFunction, status: GameStatus) {
  switch (status.kind) {
    case 'in-progress':
      return t('game.announce.turn', { player: playerName(t, status.turn) });
    case 'won':
      return t('game.announce.won', { player: playerName(t, status.winner) });
    case 'draw':
      return t('game.announce.draw');
  }
}

/**
 * The screen-reader message for an event, given the game state after it. Every message ends with
 * the outcome so a listener always knows whose turn it is without exploring the board.
 */
export function announcementFor(t: TFunction, event: GameEvent, game: GameState): string {
  const next = outcome(t, game.status);
  switch (event.type) {
    case 'played': {
      const played = t('game.announce.played', {
        player: playerName(t, event.player),
        position: positionName(t, event.cell),
      });
      return `${played} ${next}`;
    }
    case 'undo':
      return `${t('game.announce.undo')} ${next}`;
    case 'redo':
      return `${t('game.announce.redo')} ${next}`;
    case 'jump': {
      const where =
        game.cursor === 0
          ? t('game.announce.start')
          : t('game.announce.jumped', { number: game.cursor });
      return `${where} ${next}`;
    }
    case 'restart':
      return t('game.announce.restart', { player: playerName(t, event.firstPlayer) });
    case 'rejected':
      switch (event.reason) {
        case 'occupied':
          return t('game.announce.occupied', {
            position: positionName(t, event.cell as CellIndex),
          });
        case 'game-over':
          return t('game.announce.gameOver');
        case 'out-of-range':
          // The board only offers real cells, so this cannot come from the UI.
          return '';
      }
  }
}
