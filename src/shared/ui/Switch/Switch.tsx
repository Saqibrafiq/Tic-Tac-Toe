import { Switch as SwitchPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib/cn';

/** An on/off switch. Label it with a <label htmlFor> or `aria-label`. */
export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        // The 44px-tall hit area wraps a smaller visual track.
        'group inline-flex h-touch w-14 shrink-0 cursor-pointer items-center rounded-full disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className="flex h-6 w-11 items-center rounded-full border border-border-strong bg-surface-muted p-0.5 transition-colors duration-(--duration-base) group-data-[state=checked]:border-accent group-data-[state=checked]:bg-accent">
        <SwitchPrimitive.Thumb className="block size-5 rounded-full bg-surface shadow-soft transition-transform duration-(--duration-base) ease-out-expo data-[state=checked]:translate-x-5 data-[state=unchecked]:bg-border-strong" />
      </span>
    </SwitchPrimitive.Root>
  );
}
