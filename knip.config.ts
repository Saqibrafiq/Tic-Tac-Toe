import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  entry: ['src/app/main.tsx'],
  project: ['src/**/*.{ts,tsx,css}'],
  // Prop and option types are exported for consumers even when only their component uses them.
  ignoreExportsUsedInFile: { interface: true, type: true },
};

export default config;
