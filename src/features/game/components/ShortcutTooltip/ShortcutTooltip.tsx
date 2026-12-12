import type { ReactNode } from 'react';

import { Kbd } from '@/shared/ui/Kbd/Kbd';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/Tooltip/Tooltip';

export interface ShortcutTooltipProps {
  label: string;
  /** Key names shown as keycaps, e.g. ["Ctrl", "Z"]. */
  keys: readonly string[];
  /** The control; it must keep its own accessible name (tooltips are not reachable on touch). */
  children: ReactNode;
}

/** A tooltip that names a control and shows its keyboard shortcut. */
export function ShortcutTooltip({ label, keys, children }: ShortcutTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>
        {label}
        <span className="flex gap-0.5">
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}
