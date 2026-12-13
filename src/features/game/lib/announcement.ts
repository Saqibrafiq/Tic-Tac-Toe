import type { TFunction } from 'i18next';

import type { CellIndex, GameState, GameStatus, Player } from '@/domain/game';

import { type GameEvent, type GameMode, HUMAN_PLAYER, type PlayerNames } from '../store/gameStore';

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

/** "top left", "center", … for a cell. */
export function positionName(t: TFunction, cell: CellIndex) {
  return t(CELL_KEYS[cell]);
}

/** A player's name in two-player games, or the mark (X or O) when no name was given. */
export function playerName(t: TFunction, player: Player, names?: PlayerNames) {
  // An empty or blank name falls back to the mark.
  const name = names?.[player].trim();
  if (name) return name;
  return t(`player.${player}`);
}

/** The short status line: whose turn it is, or how the game ended. */
export function statusText(t: TFunction, status: GameStatus, mode: GameMode, names?: PlayerNames) {
  const vsComputer = mode === 'ai';
  switch (status.kind) {
    case 'in-progress':
      if (!vsComputer) return t('game.status.turn', { player: playerName(t, status.turn, names) });
      return status.turn === HUMAN_PLAYER ? t('game.status.yourTurn') : t('game.status.thinking');
    case 'won':
      if (!vsComputer) return t('game.status.won', { player: playerName(t, status.winner, names) });
      return status.winner === HUMAN_PLAYER
        ? t('game.status.youWon')
        : t('game.status.computerWon');
    case 'draw':
      return t('game.status.draw');
  }
}

/** What happens next, as a sentence: whose turn it is, or how the game ended. */
function outcome(t: TFunction, status: GameStatus, mode: GameMode, names?: PlayerNames) {
  const vsComputer = mode === 'ai';
  switch (status.kind) {
    case 'in-progress':
      if (!vsComputer)
        return t('game.announce.turn', { player: playerName(t, status.turn, names) });
      return status.turn === HUMAN_PLAYER
        ? t('game.announce.yourTurn')
        : t('game.announce.computerTurn');
    case 'won':
      if (!vsComputer)
        return t('game.announce.won', { player: playerName(t, status.winner, names) });
      return status.winner === HUMAN_PLAYER
        ? t('game.announce.youWon')
        : t('game.announce.computerWon');
    case 'draw':
      return t('game.announce.draw');
  }
}

function playedText(
  t: TFunction,
  player: Player,
  cell: CellIndex,
  mode: GameMode,
  names?: PlayerNames,
) {
  const position = positionName(t, cell);
  if (mode === 'local')
    return t('game.announce.played', { player: playerName(t, player, names), position });
  return player === HUMAN_PLAYER
    ? t('game.announce.youPlayed', { position })
    : t('game.announce.computerPlayed', { position });
}

function restartText(t: TFunction, firstPlayer: Player, mode: GameMode, names?: PlayerNames) {
  if (mode === 'local')
    return t('game.announce.restart', { player: playerName(t, firstPlayer, names) });
  return firstPlayer === HUMAN_PLAYER
    ? t('game.announce.restartYou')
    : t('game.announce.restartComputer');
}

/**
 * The screen-reader message for an event, given the game state after it. Every message ends with
 * the outcome so a listener always knows whose turn it is without exploring the board.
 */
export function announcementFor(
  t: TFunction,
  event: GameEvent,
  game: GameState,
  mode: GameMode,
  names?: PlayerNames,
): string {
  const next = outcome(t, game.status, mode, names);
  switch (event.type) {
    case 'played':
      return `${playedText(t, event.player, event.cell, mode, names)} ${next}`;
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
      return restartText(t, event.firstPlayer, mode, names);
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
