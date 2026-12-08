import type { Configuration } from 'lint-staged';

const config: Configuration = {
  '*.{ts,tsx}': ['eslint --fix --max-warnings=0', 'prettier --write'],
  '*.{js,json,md,yml,yaml,css,html}': 'prettier --write',
};

export default config;
