import { cva, type VariantProps } from 'class-variance-authority';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

const toggleItemVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted transition-colors duration-(--duration-fast) hover:text-text disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-surface-muted data-[state=on]:text-text [&_svg]:size-4',
  {
    variants: {
      size: {
        sm: 'h-9 min-w-9 px-2',
        md: 'h-touch min-w-touch px-3',
      },
    },
    defaultVariants: { size: 'md' },
  },
);

/** A set of toggle buttons (single or multiple selection). Give it an `aria-label`. */
export function ToggleGroup({
  className,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn(
        'inline-flex items-center gap-1 rounded-xl border border-border p-1',
        className,
      )}
      {...props}
    />
  );
}

export function ToggleGroupItem({
  className,
  size,
  ...props
}: ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleItemVariants>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleItemVariants({ size }), className)}
      {...props}
    />
  );
}
