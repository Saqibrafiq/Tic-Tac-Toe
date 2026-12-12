import { useTranslation } from 'react-i18next';

import type { SearchTreeNode } from '@/domain/ai';
import { cn } from '@/shared/lib/cn';

import { MiniBoard } from '../MiniBoard/MiniBoard';
import { moveText, outcomeText } from './nodeText';

/**
 * The details card for the hovered or focused node: its position and score. Visual only, since
 * the same text is the node's accessible name.
 */
export function NodeDetails({
  node,
  x,
  y,
  className,
}: {
  node: SearchTreeNode;
  /** Screen position of the node inside the tree view, in px. */
  x: number;
  y: number;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <div
      aria-hidden="true"
      data-testid="node-details"
      style={{ left: x, top: y }}
      className={cn(
        'pointer-events-none absolute z-10 flex -translate-x-1/2 translate-y-6 items-center gap-3 rounded-xl border border-border bg-surface p-2.5 text-sm shadow-elevated',
        className,
      )}
    >
      <MiniBoard board={node.board} highlight={node.move} />
      <div className="flex flex-col gap-0.5 whitespace-nowrap">
        <span className="font-medium">{moveText(t, node)}</span>
        <span className="text-muted">{outcomeText(t, node)}</span>
      </div>
    </div>
  );
}
