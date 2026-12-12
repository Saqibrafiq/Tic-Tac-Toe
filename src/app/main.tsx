import './styles/globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';
import { initI18n } from '@/app/i18n/i18n';

const ROOT_ELEMENT_ID = 'root';

const rootElement = document.getElementById(ROOT_ELEMENT_ID);

if (!rootElement) {
  throw new Error(`Missing #${ROOT_ELEMENT_ID} element in index.html`);
}

await initI18n();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
