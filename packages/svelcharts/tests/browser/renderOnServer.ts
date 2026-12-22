import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import type { BrowserCommand } from 'vitest/node';
import { createServer, type ViteDevServer } from 'vite';
import { aliases } from '../aliases.ts';

let server: Promise<ViteDevServer> | undefined;

const startServer = () =>
  createServer({
    configFile: false,
    cacheDir: 'node_modules/.vite/render-on-server', // sharing Vitest's cache corrupts it
    root: fileURLToPath(new URL('../..', import.meta.url)),
    plugins: [svelte()],
    resolve: { alias: aliases('server') },
    // With HMR on, Svelte emits extra markers that components compiled without HMR do not expect.
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    appType: 'custom',
    logLevel: 'error',
  });

/** Browser tests call this to get genuine server HTML, which they then hydrate. */
export const renderOnServer: BrowserCommand<[component: string, props: Record<string, unknown>]> = async (
  _context,
  component,
  props,
) => {
  const vite = await (server ??= startServer());
  const { render } = await vite.ssrLoadModule('svelte/server');
  const { default: Component } = await vite.ssrLoadModule(component);
  return render(Component, { props }).body as string;
};

declare module 'vitest/browser' {
  interface BrowserCommands {
    renderOnServer: (component: string, props: Record<string, unknown>) => Promise<string>;
  }
}
