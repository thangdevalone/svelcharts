import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { renderOnServer } from './tests/browser/renderOnServer.ts';
import { aliases } from './tests/aliases.ts';

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Ported specs that touch real elements. */
const needsBrowser = ['tests/recharts/util/getElementSize.spec.ts'];

/** Dependencies have to be known before the first test: one that Vite discovers later reloads the page under it. */
const compat = ['get', 'last', 'maxBy', 'omit', 'range', 'sortBy', 'sumBy', 'uniqBy'];

/** `BROWSER=firefox` or `BROWSER=webkit` runs the browser tests there. Both have to be installed with Playwright. */
const browser = (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit';

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: 'unit', include: ['tests/unit/**/*.spec.ts'], environment: 'node' },
        resolve: { alias: aliases('server') },
      },
      {
        // Specs ported from Recharts, which rely on global test functions.
        test: {
          name: 'recharts',
          include: ['tests/recharts/**/*.spec.ts'],
          exclude: needsBrowser,
          environment: 'node',
          globals: true,
          setupFiles: [dir('tests/recharts/setup.ts')],
        },
      },
      {
        plugins: [svelte()],
        test: {
          name: 'ssr',
          include: ['tests/ssr/**/*.spec.ts'],
          environment: 'node',
          setupFiles: [dir('tests/failOnConsole.ts')],
        },
        resolve: { alias: aliases('server') },
      },
      {
        plugins: [svelte()],
        optimizeDeps: {
          include: [
            'svelte',
            'svelte/internal/client',
            'svelte/internal/disclose-version',
            'esm-env',
            ...['d3-scale', 'd3-shape', 'decimal.js-light', ...compat.map((name) => `es-toolkit/compat/${name}`)],
          ],
        },
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.spec.ts', ...needsBrowser],
          setupFiles: [dir('tests/failOnConsole.ts')],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            // Locally the installed Chrome is used, so nothing has to be downloaded.
            provider: playwright(
              browser === 'chromium' && !process.env.CI ? { launchOptions: { channel: 'chrome' } } : {},
            ),
            instances: [{ browser }],
            commands: { renderOnServer },
          },
        },
        resolve: { alias: aliases('browser') },
      },
    ],
  },
});
