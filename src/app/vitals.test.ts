import { describe, expect, it, vi } from 'vitest';
import type { Metric } from 'web-vitals';

import { createBeaconReporter, logVital, reportWebVitals } from './vitals';

const measured = vi.hoisted(() => [] as string[]);

vi.mock('web-vitals', () => {
  const measure = (name: string) => (report: (metric: unknown) => void) => {
    measured.push(name);
    report({ name });
  };
  return {
    onCLS: measure('CLS'),
    onFCP: measure('FCP'),
    onINP: measure('INP'),
    onLCP: measure('LCP'),
    onTTFB: measure('TTFB'),
  };
});

const METRIC = {
  name: 'LCP',
  value: 1234.5678,
  rating: 'good',
  id: 'v1',
  navigationType: 'navigate',
} as Metric;

describe('web vitals', () => {
  it('measures every metric', async () => {
    const report = vi.fn();
    await reportWebVitals(report);
    expect(measured).toEqual(['CLS', 'FCP', 'INP', 'LCP', 'TTFB']);
    expect(report).toHaveBeenCalledTimes(5);
  });

  it('sends a metric as a beacon, falling back to fetch', () => {
    const sendBeacon = vi.fn(() => true);
    const fetch = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('navigator', { sendBeacon });
    vi.stubGlobal('fetch', fetch);
    const report = createBeaconReporter('/vitals');

    report(METRIC);
    expect(sendBeacon).toHaveBeenCalledWith('/vitals', expect.stringContaining('"name":"LCP"'));
    expect(fetch).not.toHaveBeenCalled();

    sendBeacon.mockReturnValue(false);
    report(METRIC);
    expect(fetch).toHaveBeenCalledWith('/vitals', expect.objectContaining({ keepalive: true }));
  });

  it('logs a metric in development', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    logVital(METRIC);
    expect(info).toHaveBeenCalledWith('[web-vitals] LCP: 1234.57 (good)');
  });
});
