import { InsightPanel } from '@/features/ai-insight/components/InsightPanel/InsightPanel';
import type { InsightPosition } from '@/features/ai-insight/hooks/useSearchTree';
import type { BuildTree } from '@/features/ai-insight/insightContext';
import { InsightProvider } from '@/features/ai-insight/InsightProvider';

/** The Insight panel wired to the AI worker, in its own chunk (see App). */
export function InsightPanelWithWorker({
  position,
  buildTree,
}: {
  position: InsightPosition;
  buildTree: BuildTree;
}) {
  return (
    <InsightProvider buildTree={buildTree}>
      <InsightPanel position={position} />
    </InsightProvider>
  );
}
