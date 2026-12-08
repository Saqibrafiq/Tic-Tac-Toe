import { describe, expect, it } from 'vitest';

import { cn } from './cn';

describe('cn', () => {
  it('joins conditional classes', () => {
    const isActive = Boolean(Number('0'));
    expect(cn('a', isActive && 'b', undefined, ['c', { d: true, e: false }])).toBe('a c d');
  });

  it('lets later Tailwind classes win', () => {
    expect(cn('bg-surface px-2', 'bg-accent px-4')).toBe('bg-accent px-4');
  });

  it('understands custom token names', () => {
    expect(cn('shadow-soft', 'shadow-elevated')).toBe('shadow-elevated');
    expect(cn('text-sm', 'text-display')).toBe('text-display');
  });
});
