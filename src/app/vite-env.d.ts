/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** Optional: where to POST Web Vitals in production. Unset means they are not sent. */
  readonly VITE_VITALS_ENDPOINT?: string;
}
