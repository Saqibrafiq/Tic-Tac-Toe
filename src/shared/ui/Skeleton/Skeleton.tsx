import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

/**
 * A loading placeholder. Hidden from assistive tech: announce loading on the container instead
 * (e.g. `aria-busy`).
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn(
        'animate-shimmer rounded-lg bg-[linear-gradient(90deg,var(--surface-muted)_25%,var(--border)_50%,var(--surface-muted)_75%)] bg-size-[200%_100%]',
        className,
      )}
      {...props}
    />
  );
}
