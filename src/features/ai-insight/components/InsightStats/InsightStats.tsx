import { useTranslation } from 'react-i18next';

import type { SearchTreeStats } from '@/domain/ai';

/** Numbers about the search: how much work it did and how much pruning saved. */
export function InsightStats({
  stats,
  timeMs,
  className,
}: {
  stats: SearchTreeStats;
  timeMs: number;
  className?: string;
}) {
  const { t, i18n } = useTranslation();
  const number = new Intl.NumberFormat(i18n.language);
  const entries = [
    { id: 'nodes', label: t('insight.stats.nodes'), value: number.format(stats.nodes) },
    { id: 'pruned', label: t('insight.stats.pruned'), value: number.format(stats.pruned) },
    { id: 'depth', label: t('insight.stats.depth'), value: number.format(stats.depth) },
    {
      id: 'time',
      label: t('insight.stats.time'),
      value: t('insight.stats.timeValue', { ms: number.format(Math.round(timeMs)) }),
    },
  ];

  return (
    <div role="group" aria-label={t('insight.stats.label')} className={className}>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col-reverse gap-0.5 rounded-xl bg-surface-muted p-3"
          >
            <dt className="text-xs text-muted">{entry.label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{entry.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
