import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

const spinnerVariants = cva(
  'inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent',
  {
    variants: {
      size: {
        sm: 'size-3.5',
        md: 'size-4',
        lg: 'size-6',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

type SpinnerProps = ComponentProps<'span'> &
  VariantProps<typeof spinnerVariants> &
  (
    | { /** Announced to screen readers. */ label: string; decorative?: false }
    | {
        /** Hidden from assistive tech when the surrounding UI already says what is loading. */ decorative: true;
        label?: never;
      }
  );

export function Spinner({ className, size, label, decorative, ...props }: SpinnerProps) {
  return (
    <span
      {...(decorative ? { 'aria-hidden': true } : { role: 'status', 'aria-label': label })}
      data-slot="spinner"
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    />
  );
}
