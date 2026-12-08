import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';
import { Button, type ButtonProps } from '@/shared/ui/Button/Button';

export type IconButtonProps = Omit<ButtonProps, 'children' | 'size' | 'asChild'> & {
  /** Accessible name. Required because the button shows only an icon. */
  label: string;
  icon: ReactNode;
  size?: 'sm' | 'md';
};

const SIZE_CLASSES = { sm: 'size-9', md: 'size-touch' } as const;

/** A square button that shows only an icon; `label` becomes its accessible name. */
export function IconButton({
  label,
  icon,
  size = 'md',
  variant = 'ghost',
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      variant={variant}
      size="icon"
      className={cn(SIZE_CLASSES[size], className)}
      {...props}
    >
      <span aria-hidden="true" className="contents">
        {icon}
      </span>
    </Button>
  );
}
