import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

/**
 * A single-line text field. Label it with <label htmlFor> (preferred) or `aria-label`; the
 * placeholder is a hint, never the label.
 */
export function Input({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      type={type}
      className={cn(
        'h-touch w-full min-w-0 rounded-xl border border-border-strong bg-surface px-3 text-sm text-text placeholder:text-muted',
        'transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger',
        className,
      )}
      {...props}
    />
  );
}
