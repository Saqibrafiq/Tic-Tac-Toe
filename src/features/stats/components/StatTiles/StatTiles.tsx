import { cn } from '@/shared/lib/cn';

export interface StatEntry {
  readonly id: string;
  readonly label: string;
  readonly value: string;
}

/** A row of labelled numbers, as a description list. */
export function StatTiles({
  entries,
  label,
  className,
}: {
  entries: readonly StatEntry[];
  /** Accessible name of the group. */
  label: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={className}>
      <dl className={cn('grid grid-cols-2 gap-2', entries.length > 3 && 'sm:grid-cols-4')}>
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
