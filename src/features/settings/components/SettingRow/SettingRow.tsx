import { type ReactNode, useId } from 'react';

/**
 * A setting's caption, optional hint and control. The control gets its accessible name and
 * description from the ids passed to `children`.
 */
export function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: (ids: { labelId: string; hintId: string | undefined }) => ReactNode;
}) {
  const labelId = useId();
  const hintId = useId();

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span id={labelId} className="text-sm font-medium">
          {label}
        </span>
        {hint && (
          <span id={hintId} className="text-xs text-muted">
            {hint}
          </span>
        )}
      </div>
      {children({ labelId, hintId: hint ? hintId : undefined })}
    </div>
  );
}
