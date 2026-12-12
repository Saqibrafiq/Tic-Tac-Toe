import { cn } from '@/shared/lib/cn';

/**
 * The app's mark: an X and an O in the player colours. A static SVG (the game's animated Mark
 * would pull the animation library into the first load).
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={cn('size-7', className)}
      fill="none"
      strokeWidth={9}
      strokeLinecap="round"
    >
      <path d="M14 14 46 46M46 14 14 46" className="stroke-player-x" />
      <circle cx={70} cy={70} r={17} className="stroke-player-o" />
    </svg>
  );
}
