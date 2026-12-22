import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { renderOnServer } from './tests/browser/renderOnServer.ts';
import { aliases } from './tests/aliases.ts';

const dir = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: 'unit', include: ['tests/unit/**/*.spec.ts'], environment: 'node' },
        resolve: { alias: aliases('server') },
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
        optimizeDeps: { include: ['svelte', 'svelte/internal/client', 'svelte/internal/disclose-version', 'esm-env'] },
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.spec.ts'],
          setupFiles: [dir('tests/failOnConsole.ts')],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            // Locally the installed Chrome is used, so nothing has to be downloaded.
            provider: playwright(process.env.CI ? {} : { launchOptions: { channel: 'chrome' } }),
            instances: [{ browser: 'chromium' }],
            commands: { renderOnServer },
          },
        },
        resolve: { alias: aliases('browser') },
      },
    ],
  },
});
