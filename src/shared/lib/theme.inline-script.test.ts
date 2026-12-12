// @vitest-environment node
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { PREFERENCES_STORAGE_KEY } from '../preferences/preferences';
import { THEME_STORAGE_KEY } from './theme';

describe('no-flash theme script in index.html', () => {
  const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8');

  it('reads the same storage key as the theme store', () => {
    expect(html).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
  });

  it('runs in <head>, before the app bundle', () => {
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain(THEME_STORAGE_KEY);
  });
});

describe('no-flash motion setting in index.html', () => {
  const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8');

  it('reads the same storage key as the preferences store', () => {
    expect(html).toContain(`localStorage.getItem('${PREFERENCES_STORAGE_KEY}')`);
  });
});
