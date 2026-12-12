import type { Metric } from 'web-vitals';

export type VitalsReporter = (metric: Metric) => void;

/** Measures the Core Web Vitals (plus FCP and TTFB). The library loads after the app. */
export async function reportWebVitals(report: VitalsReporter) {
  const { onCLS, onFCP, onINP, onLCP, onTTFB } = await import('web-vitals');
  for (const measure of [onCLS, onFCP, onINP, onLCP, onTTFB]) measure(report);
}

/** Sends each metric to an endpoint; `sendBeacon` survives the page being closed. */
export function createBeaconReporter(endpoint: string): VitalsReporter {
  return ({ name, value, rating, id, navigationType }) => {
    const body = JSON.stringify({
      name,
      value,
      rating,
      id,
      navigationType,
      path: window.location.pathname,
    });
    if (!navigator.sendBeacon(endpoint, body)) {
      void fetch(endpoint, { method: 'POST', body, keepalive: true }).catch(() => undefined);
    }
  };
}

/** Development: log each metric. */
export const logVital: VitalsReporter = ({ name, value, rating }) => {
  console.info(`[web-vitals] ${name}: ${value.toFixed(2)} (${rating})`);
};
