import { useNavigate, useSearch } from '@tanstack/react-router';

import { AnalysisPage } from '@/features/ai-insight/components/AnalysisPage/AnalysisPage';
import { InsightProvider } from '@/features/ai-insight/InsightProvider';

import { useAppServices } from '../services';
import { fromInsightSearch, toInsightSearch } from './insightSearch';
import { MotionProvider } from './MotionProvider';

/** /insight: the analysis board. The position lives in the URL, so it can be shared. */
export function InsightRoute() {
  const search = useSearch({ from: '/insight' });
  const navigate = useNavigate();
  const { ai } = useAppServices();
  return (
    <MotionProvider>
      <InsightProvider buildTree={ai.buildTree}>
        <AnalysisPage
          position={fromInsightSearch(search)}
          onPositionChange={(position) => {
            // Replace, so moving around the board does not fill the back button's history.
            void navigate({ to: '/insight', search: toInsightSearch(position), replace: true });
          }}
        />
      </InsightProvider>
    </MotionProvider>
  );
}
