import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const library = (path: string) => fileURLToPath(new URL(`../svelcharts/src/lib/${path}`, import.meta.url));

// Compare the sources, so that a change shows up here without building first.
const alias = [
  { find: '#collect', replacement: library('state/collect.browser.ts') },
  { find: /^svelcharts\/core/, replacement: library('core') },
  { find: /^svelcharts$/, replacement: library('index.ts') },
];

/** Dependencies have to be known before the first test: one that Vite discovers later reloads the page under it. */
const compat = ['get', 'last', 'maxBy', 'omit', 'range', 'sortBy', 'sumBy', 'uniqBy'];

/** `BROWSER=firefox` or `BROWSER=webkit` runs the browser tests there. Both have to be installed with Playwright. */
const browser = (process.env.BROWSER ?? 'chromium') as 'chromium' | 'firefox' | 'webkit';

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: 'core',
          include: ['tests/core/**/*.spec.ts'],
          // Recharts' internal modules are ES modules that Node cannot load without a bundler.
          server: { deps: { inline: [/recharts/] } },
        },
      },
      {
        plugins: [svelte()],
        resolve: { alias, dedupe: ['svelte'] },
        optimizeDeps: {
          include: [
            'react',
            'react-dom',
            'react-dom/client',
            'react-dom/server',
            'recharts',
            ...[
              'd3-scale',
              'd3-shape',
              'decimal.js-light',
              'esm-env',
              ...compat.map((name) => `es-toolkit/compat/${name}`),
            ].map((name) => `svelcharts > ${name}`),
          ],
        },
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.spec.ts'],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright(
              browser === 'chromium' && !process.env.CI ? { launchOptions: { channel: 'chrome' } } : {},
            ),
            instances: [{ browser, viewport: { width: 1000, height: 800 } }],
          },
        },
      },
    ],
  },
});
