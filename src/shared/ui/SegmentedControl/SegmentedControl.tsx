import { RadioGroup } from 'radix-ui';
import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Accessible name of the group, e.g. "Difficulty". */
  label: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Pick exactly one of a few options, shown as connected pills. Semantically a radio group,
 * so arrow keys move the selection.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  label,
  className,
  disabled = false,
}: SegmentedControlProps<T>) {
  return (
    <RadioGroup.Root
      data-slot="segmented-control"
      aria-label={label}
      value={value}
      disabled={disabled}
      orientation="horizontal"
      onValueChange={(next) => {
        const option = options.find((candidate) => candidate.value === next);
        if (option) onValueChange(option.value);
      }}
      className={cn(
        'inline-grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-surface-muted p-1',
        className,
      )}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium text-muted transition-[background-color,color,box-shadow] duration-(--duration-base) ease-out-expo hover:text-text disabled:pointer-events-none disabled:opacity-50 data-[state=checked]:bg-surface data-[state=checked]:text-text data-[state=checked]:shadow-soft"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
