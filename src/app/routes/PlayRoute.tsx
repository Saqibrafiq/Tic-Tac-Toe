import { Link } from '@tanstack/react-router';
import { Maximize2 } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';

import { GamePage } from '@/features/game/components/GamePage/GamePage';
import { Button } from '@/shared/ui/Button/Button';
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton';

import { GameProviders } from './GameProviders';
import { toInsightSearch } from './insightSearch';

// AI Insight (d3-hierarchy and the tree view) loads only when it is first opened.
const InsightPanel = lazy(() =>
  import('@/features/ai-insight/components/InsightPanel/InsightPanel').then((module) => ({
    default: module.InsightPanel,
  })),
);

/** /play: the game, with the Insight panel and a link to analyse the position full-page. */
export function PlayRoute() {
  const { t } = useTranslation();
  return (
    <GameProviders>
      <GamePage
        renderInsight={(position) => (
          <div className="flex flex-col gap-3">
            <Suspense fallback={<Skeleton className="h-96" />}>
              <InsightPanel position={position} />
            </Suspense>
            <Button asChild variant="ghost" className="self-start">
              <Link to="/insight" search={toInsightSearch(position)}>
                <Maximize2 aria-hidden="true" />
                {t('play.openInsight')}
              </Link>
            </Button>
          </div>
        )}
      />
    </GameProviders>
  );
}
