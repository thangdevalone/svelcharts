import { fileURLToPath } from 'node:url';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter() })],
  resolve: {
    alias: {
      // The /layers page checks internals that have no public component yet. Drop it once LineChart exists.
      'svelcharts-src': fileURLToPath(new URL('./node_modules/svelcharts/dist', import.meta.url)),
    },
  },
});
