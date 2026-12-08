import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** tailwind-merge needs to know custom token names so it resolves conflicts between them. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      shadow: ['soft', 'elevated'],
      text: ['display'],
    },
  },
});

/** Joins class names conditionally and lets later Tailwind classes override earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
