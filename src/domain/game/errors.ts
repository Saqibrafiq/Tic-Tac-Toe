export type InvalidMoveReason = 'out-of-range' | 'occupied' | 'game-over';

const MESSAGES: Record<InvalidMoveReason, string> = {
  'out-of-range': 'Cell index is not on the board',
  occupied: 'Cell is already taken',
  'game-over': 'The game is already over',
};

/** Thrown when a move breaks the rules. `reason` lets callers react without parsing text. */
export class InvalidMoveError extends Error {
  override readonly name = 'InvalidMoveError';
  readonly reason: InvalidMoveReason;
  readonly cell: number;

  constructor(reason: InvalidMoveReason, cell: number) {
    super(`${MESSAGES[reason]} (cell ${String(cell)})`);
    this.reason = reason;
    this.cell = cell;
  }
}
