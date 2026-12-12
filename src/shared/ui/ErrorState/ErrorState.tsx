import { CircleAlert, SearchX } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

const ICONS = { error: CircleAlert, 'not-found': SearchX } as const;

export interface ErrorStateProps {
  title: string;
  description: string;
  /** Actions such as "Try again" and "Go home". */
  children?: ReactNode;
  kind?: keyof typeof ICONS;
  /** Technical details, shown collapsed under `detailsLabel`. */
  details?: string | undefined;
  detailsLabel?: string;
  className?: string;
}

/** A friendly full-page message for errors and missing pages, with a heading and actions. */
export function ErrorState({
  title,
  description,
  children,
  kind = 'error',
  details,
  detailsLabel,
  className,
}: ErrorStateProps) {
  const Icon = ICONS[kind];
  return (
    <div
      data-slot="error-state"
      className={cn(
        'mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center',
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-surface-muted text-muted">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted">{description}</p>
      </div>
      {children && <div className="flex flex-wrap justify-center gap-2">{children}</div>}
      {details && detailsLabel && (
        <details className="w-full text-left text-sm">
          <summary className="cursor-pointer text-muted">{detailsLabel}</summary>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-surface-muted p-3 font-mono text-xs whitespace-pre-wrap">
            {details}
          </pre>
        </details>
      )}
    </div>
  );
}
