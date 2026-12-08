import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

/** A keyboard key, e.g. in shortcut hints. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-border bg-surface-muted px-1 font-mono text-[0.6875rem] font-medium text-muted',
        className,
      )}
      {...props}
    />
  );
}
