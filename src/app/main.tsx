import './styles/globals.css';

import i18next from 'i18next';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import { initI18n } from '@/app/i18n/i18n';
import { getInstallPrompt } from '@/app/pwa/installPrompt';
import { createBeaconReporter, logVital, reportWebVitals } from '@/app/vitals';

const ROOT_ELEMENT_ID = 'root';

const rootElement = document.getElementById(ROOT_ELEMENT_ID);

if (!rootElement) {
  throw new Error(`Missing #${ROOT_ELEMENT_ID} element in index.html`);
}

// Listen before rendering: the browser may offer installation right away.
getInstallPrompt();
await initI18n();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (import.meta.env.PROD) {
  void Promise.all([import('virtual:pwa-register'), import('@/app/pwa/registerPwa')]).then(
    ([{ registerSW }, { registerPwa }]) => {
      registerPwa(registerSW, i18next.t);
    },
  );
}

const vitalsEndpoint = import.meta.env.VITE_VITALS_ENDPOINT;
if (vitalsEndpoint) void reportWebVitals(createBeaconReporter(vitalsEndpoint));
else if (import.meta.env.DEV) void reportWebVitals(logVital);
