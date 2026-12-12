import type { TFunction } from 'i18next';

import type { SearchTreeNode } from '@/domain/ai';
import type { CellIndex } from '@/domain/game';

import { describeOutcome } from '../../lib/outcome';

const POSITION_KEYS = [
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

/** "top left", "center", … */
export function positionText(t: TFunction, cell: CellIndex) {
  return t(POSITION_KEYS[cell]);
}

/** "X plays center", or "Current position" for the root. */
export function moveText(t: TFunction, node: SearchTreeNode) {
  if (node.move === null || node.mover === null) return t('insight.root');
  return t('insight.move', {
    player: t(`player.${node.mover}`),
    position: positionText(t, node.move),
  });
}

/** "win in 3 moves", "at least draw", "pruned, not searched"… */
export function outcomeText(t: TFunction, node: SearchTreeNode) {
  const { outcome, moves, bound } = describeOutcome(node);
  let text: string;
  switch (outcome) {
    case 'win':
      text = t('insight.outcome.win', { count: moves });
      break;
    case 'loss':
      text = t('insight.outcome.loss', { count: moves });
      break;
    case 'draw':
      text = t('insight.outcome.draw');
      break;
    case 'pruned':
      return t('insight.outcome.pruned');
  }
  if (bound === 'lower') return t('insight.outcome.atLeast', { outcome: text });
  if (bound === 'upper') return t('insight.outcome.atMost', { outcome: text });
  return text;
}

/** The short label drawn inside a node: W3, L2, D or –. */
export function shortText(t: TFunction, node: SearchTreeNode) {
  const { outcome, moves } = describeOutcome(node);
  switch (outcome) {
    case 'win':
      return t('insight.short.win', { count: moves });
    case 'loss':
      return t('insight.short.loss', { count: moves });
    case 'draw':
      return t('insight.short.draw');
    case 'pruned':
      return t('insight.short.pruned');
  }
}

/** The full accessible name of a node in the tree. */
export function nodeLabel(t: TFunction, node: SearchTreeNode) {
  const parts = [moveText(t, node), outcomeText(t, node)];
  if (node.principal && node.move !== null) parts.push(t('insight.principal'));
  if (node.truncated) parts.push(t('insight.more'));
  return parts.join(', ');
}
