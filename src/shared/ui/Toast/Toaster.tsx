import type { ComponentProps } from 'react';
import { Toaster as Sonner } from 'sonner';

import { useTheme } from '@/shared/hooks/useTheme';

/** Mount once at the app root. Trigger toasts with `toast()` from `./toast`. */
export function Toaster(props: ComponentProps<typeof Sonner>) {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme}
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast:
            'rounded-xl! border! border-border! bg-surface! text-text! shadow-elevated! font-sans!',
          description: 'text-muted!',
        },
      }}
      {...props}
    />
  );
}
