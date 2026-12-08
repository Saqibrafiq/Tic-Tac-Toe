import type { Config } from 'prettier';

const config: Config = {
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 100,
  plugins: ['prettier-plugin-tailwindcss'],
  // Lets the plugin sort our custom token utilities (bg-surface, text-player-x, ...) correctly.
  tailwindStylesheet: './src/app/styles/globals.css',
  tailwindFunctions: ['cva', 'cn'],
};

export default config;
