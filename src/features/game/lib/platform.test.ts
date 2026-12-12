import { describe, expect, it } from 'vitest';

import { isApplePlatform } from './platform';

describe('isApplePlatform', () => {
  it('detects Apple devices from the user agent', () => {
    expect(isApplePlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)' })).toBe(
      true,
    );
    expect(isApplePlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)' })).toBe(true);
    expect(isApplePlatform({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' })).toBe(false);
  });

  it('reads the real navigator by default', () => {
    expect(typeof isApplePlatform()).toBe('boolean');
  });
});
