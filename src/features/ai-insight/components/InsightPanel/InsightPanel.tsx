import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/Card/Card';
import { Skeleton } from '@/shared/ui/Skeleton/Skeleton';

import { type InsightPosition, useSearchTree } from '../../hooks/useSearchTree';
import { InsightStats } from '../InsightStats/InsightStats';
import { SearchTreeView } from '../SearchTreeView/SearchTreeView';

const LEGEND = [
  { id: 'win', swatch: 'border-success' },
  { id: 'draw', swatch: 'border-border-strong' },
  { id: 'loss', swatch: 'border-danger' },
  { id: 'pruned', swatch: 'border-dashed border-border' },
  { id: 'principal', swatch: 'border-[3.5px] border-accent' },
] as const;

const LEGEND_KEYS = {
  win: 'insight.legend.win',
  draw: 'insight.legend.draw',
  loss: 'insight.legend.loss',
  pruned: 'insight.legend.pruned',
  principal: 'insight.legend.principal',
} as const;

/** AI Insight: the computer's search for the current position, as stats and a tree. */
export function InsightPanel({
  position,
  className,
}: {
  position: InsightPosition;
  className?: string;
}) {
  const { t } = useTranslation();
  const { state, loading, expand, retry } = useSearchTree(position);
  const positionKey = `${position.firstPlayer}:${position.moves.join(',')}`;

  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardTitle>{t('insight.title')}</CardTitle>
        <CardDescription>{t('insight.description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4" aria-busy={state.status === 'loading'}>
        {state.status === 'loading' && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">{t('insight.loading')}</p>
            <Skeleton className="h-20" />
            <Skeleton className="h-[26rem]" />
          </div>
        )}
        {state.status === 'over' && <p className="text-sm text-muted">{t('insight.gameOver')}</p>}
        {state.status === 'error' && (
          <div role="alert" className="flex items-center gap-3 text-sm">
            {t('insight.error')}
            <Button size="sm" variant="secondary" onClick={retry}>
              {t('insight.retry')}
            </Button>
          </div>
        )}
        {state.status === 'ready' && (
          <>
            <InsightStats stats={state.stats} timeMs={state.timeMs} />
            <p className="text-sm text-muted">
              {t('insight.perspective', { player: t(`player.${state.perspective}`) })}
            </p>
            <ul
              aria-label={t('insight.legend.label')}
              className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted"
            >
              {LEGEND.map((item) => (
                <li key={item.id} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn('size-3 rounded-full border-2 bg-surface', item.swatch)}
                  />
                  {t(LEGEND_KEYS[item.id])}
                </li>
              ))}
            </ul>
            <SearchTreeView
              key={positionKey}
              root={state.root}
              loading={loading}
              onExpand={expand}
            />
            <p className="text-xs text-muted">{t('insight.hint')}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
