import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const library = (path: string) => fileURLToPath(new URL(`../svelcharts/src/lib/${path}`, import.meta.url));

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    // Compare the sources, so that a change shows up here without building first.
    alias: [
      { find: '#collect', replacement: library('state/collect.browser.ts') },
      { find: /^svelcharts\/core/, replacement: library('core') },
      { find: /^svelcharts$/, replacement: library('index.ts') },
    ],
    dedupe: ['svelte'],
  },
  optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react-dom/server', 'recharts'] },
  test: {
    include: ['tests/**/*.spec.ts'],
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright(process.env.CI ? {} : { launchOptions: { channel: 'chrome' } }),
      instances: [{ browser: 'chromium', viewport: { width: 1000, height: 800 } }],
    },
  },
});
