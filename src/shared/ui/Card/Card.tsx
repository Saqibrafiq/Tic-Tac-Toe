import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

const cardVariants = cva('flex flex-col gap-4 rounded-2xl border p-6 text-text', {
  variants: {
    variant: {
      solid: 'border-border bg-surface shadow-soft',
      glass: 'border-border/60 bg-surface-glass shadow-elevated backdrop-blur-xl',
    },
  },
  defaultVariants: { variant: 'solid' },
});

export function Card({
  className,
  variant,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof cardVariants>) {
  return <div data-slot="card" className={cn(cardVariants({ variant }), className)} {...props} />;
}

export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="card-header" className={cn('flex flex-col gap-1', className)} {...props} />
  );
}

/** The card's heading: h3 by default; pass `level` to fit the page's heading outline. */
export function CardTitle({
  className,
  children,
  level = 3,
  ...props
}: ComponentProps<'h3'> & { level?: 2 | 3 | 4 }) {
  const Heading = `h${String(level)}` as 'h2' | 'h3' | 'h4';
  return (
    <Heading
      data-slot="card-title"
      className={cn('text-lg font-semibold tracking-tight', className)}
      {...props}
    >
      {children}
    </Heading>
  );
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p data-slot="card-description" className={cn('text-sm text-muted', className)} {...props} />
  );
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={className} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="card-footer" className={cn('flex items-center gap-2', className)} {...props} />
  );
}
