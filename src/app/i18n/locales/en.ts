/** English strings. Other locales must have the same shape (typed via i18next.d.ts). */
export const en = {
  app: {
    title: 'Tic-Tac-Toe Lab',
    tagline: 'Classic game, engineered properly.',
  },
  player: {
    X: 'X',
    O: 'O',
  },
  game: {
    board: 'Game board',
    cell: {
      '0': 'top left',
      '1': 'top center',
      '2': 'top right',
      '3': 'middle left',
      '4': 'center',
      '5': 'middle right',
      '6': 'bottom left',
      '7': 'bottom center',
      '8': 'bottom right',
    },
    cellLabel: {
      empty: '{{position}}, empty',
      taken: '{{position}}, {{player}}',
      winning: '{{position}}, {{player}}, winning line',
    },
    status: {
      turn: '{{player}} to move',
      won: '{{player}} wins',
      draw: 'Draw',
      yourTurn: 'Your move',
      thinking: 'Computer is thinking…',
      youWon: 'You win',
      computerWon: 'Computer wins',
    },
    announce: {
      played: '{{player}} played {{position}}.',
      turn: '{{player}} to move.',
      won: '{{player}} wins.',
      draw: 'It’s a draw.',
      undo: 'Move undone.',
      redo: 'Move redone.',
      start: 'Back to the start.',
      jumped: 'Back to move {{number}}.',
      restart: 'New game. {{player}} starts.',
      occupied: '{{position}} is already taken.',
      gameOver: 'The game is over. Start a new game to play again.',
      youPlayed: 'You played {{position}}.',
      computerPlayed: 'Computer played {{position}}.',
      yourTurn: 'Your move.',
      computerTurn: 'Computer’s turn.',
      youWon: 'You win!',
      computerWon: 'Computer wins.',
      restartYou: 'New game. You start.',
      restartComputer: 'New game. Computer starts.',
    },
    controls: {
      label: 'Game controls',
      undo: 'Undo',
      redo: 'Redo',
      restart: 'New game',
      firstPlayer: 'First player',
    },
    setup: {
      title: 'Game setup',
      mode: 'Mode',
      local: '2 players',
      ai: 'vs computer',
      difficulty: 'Difficulty',
      you: 'You',
      computer: 'Computer',
    },
    difficulty: {
      easy: 'Easy',
      medium: 'Medium',
      unbeatable: 'Unbeatable',
    },
    keys: {
      ctrl: 'Ctrl',
      cmd: '⌘',
      shift: 'Shift',
    },
    history: {
      title: 'Moves',
      empty: 'No moves yet.',
      start: 'Game start',
      move: '{{player}} {{position}}',
      undone: '(undone)',
    },
    score: {
      title: 'Score',
      wins: '{{player}} wins',
      draws: 'Draws',
      yourWins: 'Your wins',
      computerWins: 'Computer wins',
    },
  },
} as const;

/**
 * The shape every locale must match.
 * @public Used by the i18next type augmentation in i18next.d.ts, which knip does not scan.
 */
export type Messages = typeof en;
