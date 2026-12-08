import { Slider as SliderPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

export type SliderProps = ComponentProps<typeof SliderPrimitive.Root> & {
  /** Accessible name for the thumb(s), e.g. "Volume". */
  label: string;
};

export function Slider({ className, label, value, defaultValue, ...props }: SliderProps) {
  const thumbCount = (value ?? defaultValue ?? [0]).length;

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        'relative flex h-touch w-full touch-none items-center select-none data-disabled:opacity-50',
        className,
      )}
      {...(value === undefined ? {} : { value })}
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-surface-muted">
        <SliderPrimitive.Range className="absolute h-full bg-accent" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbCount }, (_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={label}
          className="block size-5 rounded-full border-2 border-accent bg-surface shadow-soft transition-transform duration-(--duration-fast) hover:scale-110"
        />
      ))}
    </SliderPrimitive.Root>
  );
}
