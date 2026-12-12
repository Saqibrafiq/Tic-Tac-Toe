import js from '@eslint/js';
import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Architecture layers (see docs/AGENT_BRIEF.md §4). Each folder under src/ is an element; the
 * `boundaries/dependencies` policies below are the only allowed import directions.
 */
const ELEMENTS = [
  { type: 'app', pattern: 'src/app', partialMatch: false },
  { type: 'domain', pattern: 'src/domain/*', capture: ['context'], partialMatch: false },
  { type: 'feature', pattern: 'src/features/*', capture: ['feature'], partialMatch: false },
  { type: 'shared', pattern: 'src/shared/*', capture: ['kind'], partialMatch: false },
  { type: 'worker', pattern: 'src/workers', partialMatch: false },
  { type: 'test', pattern: 'src/test', partialMatch: false },
];

const NOT_DOMAIN = ['app', 'feature', 'shared', 'worker', 'test'];

/** Browser APIs that must never appear in the pure domain layer. */
const BROWSER_GLOBALS = [
  'window',
  'document',
  'navigator',
  'location',
  'localStorage',
  'sessionStorage',
  'fetch',
  'setTimeout',
  'setInterval',
  'requestAnimationFrame',
] as const;

export default defineConfig(
  globalIgnores([
    'dist',
    'coverage',
    'storybook-static',
    'playwright-report',
    'test-results',
    'node_modules',
  ]),

  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },

  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/consistent-type-exports': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', 'ts-ignore': true },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportDefaultDeclaration',
          message: 'Use named exports (config files are exempt).',
        },
      ],
    },
  },

  // Node-side config files
  {
    files: [
      '*.config.ts',
      '.size-limit.ts',
      'types/**/*.d.ts',
      '.storybook/*.{ts,tsx}',
      'scripts/*.ts',
    ],
    languageOptions: { globals: globals.node },
    rules: { 'no-restricted-syntax': 'off' },
  },

  // React application code
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    extends: [
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
      jsxA11y.flatConfigs.strict,
    ],
  },

  // Architecture boundaries
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: { alwaysTryTypes: true, project: './tsconfig.app.json' },
      },
      'boundaries/elements': ELEMENTS,
      // Storybook config sits outside the layers; stories import its typed preview.
      'boundaries/ignore': ['.storybook/**'],
      // Test files, and a feature's own test helpers (src/features/<name>/test), may use test utils.
      'boundaries/files': [
        { pattern: ['src/**/*.test.{ts,tsx}', 'src/features/*/test/**'], category: 'test' },
      ],
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown-dependencies': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkAllOrigins: true,
          policies: [
            // Only the outer layers may use npm packages and Node built-ins; domain stays pure.
            {
              from: { element: { types: NOT_DOMAIN } },
              allow: { to: { module: { origin: ['external', 'core'] } } },
            },
            {
              from: { element: { type: 'domain' } },
              allow: { to: { element: { type: 'domain' } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: [
                { to: { element: { types: ['domain', 'shared'] } } },
                {
                  to: {
                    element: {
                      type: 'feature',
                      captured: { feature: '{{ from.element.captured.feature }}' },
                    },
                  },
                },
              ],
            },
            {
              from: { element: { type: 'worker' } },
              allow: { to: { element: { types: ['domain', 'shared'] } } },
            },
            {
              from: { element: { type: 'app' } },
              allow: {
                to: { element: { types: ['app', 'domain', 'feature', 'shared', 'worker'] } },
              },
            },
            {
              from: { element: { type: 'test' } },
              allow: { to: { element: { types: NOT_DOMAIN.concat('domain') } } },
            },
            // Test files anywhere (domain included) may use test libraries and shared test utils.
            {
              from: { file: { categories: 'test' } },
              allow: [
                { to: { element: { type: 'test' } } },
                { to: { module: { origin: ['external', 'core'] } } },
              ],
            },
          ],
        },
      ],
    },
  },

  // Outside the domain, use each domain module's public API (index.ts), not its internals.
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/domain/[^/]+/.+',
              message: 'Import from the domain module’s public API, e.g. "@/domain/game".',
            },
          ],
        },
      ],
    },
  },

  // Domain purity: no browser APIs
  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...BROWSER_GLOBALS.map((name) => ({
          name,
          message: 'The domain layer is pure: no browser APIs.',
        })),
      ],
    },
  },

  // End-to-end tests (Playwright): Node plus page callbacks
  {
    files: ['e2e/**/*.ts'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },

  // Tests and stories
  {
    files: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/**/*.stories.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  // The plugin's exported config type is looser than ESLint's; the shape is a flat config array.
  ...(storybook.configs['flat/recommended'] as unknown as Linter.Config[]),

  prettier,
);
