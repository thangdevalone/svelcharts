import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
export const libraries = {
  svelcharts: { title: 'svelcharts', package: 'svelcharts' },
  tanstack: { title: 'TanStack Charts', package: '@tanstack/charts' },
  unovis: { title: 'Unovis', package: '@unovis/svelte' },
  chartjs: { title: 'Chart.js', package: 'chart.js', drawsOn: 'canvas' },
  svelteplot: { title: 'SveltePlot', package: 'svelteplot' },
  layerchart: { title: 'LayerChart', package: 'layerchart' },
};

const bundle = (name, input, outDir, external) =>
  build({
    root,
    configFile: false,
    logLevel: 'error',
    plugins: [svelte({ configFile: false })],
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: {
      alias: {
        '#chart': `${root}src/${name}.svelte`,
        // The build of this repository.
        svelcharts: `${root}../packages/svelcharts/dist/index.js`,
      },
      dedupe: ['svelte'],
    },
    build: {
      outDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      rolldownOptions: {
        input,
        external,
        preserveEntrySignatures: 'strict',
        output: { entryFileNames: 'main.js', assetFileNames: 'main[extname]', codeSplitting: false },
      },
    },
  });

// The heading is painted first and the chart is loaded after it. If both raced, Lighthouse would sometimes count the
// whole chart as part of the first paint, whatever the library.
const script = `<script>requestAnimationFrame(() => setTimeout(() => {
  document.head.append(Object.assign(document.createElement('script'), { type: 'module', src: 'main.js' }));
}))</script>`;

/** A page for each library, and its chart alone, without Svelte, to weigh it. */
export async function buildAll() {
  for (const name of Object.keys(libraries)) {
    await bundle(name, `${root}src/page.js`, `${root}dist/${name}`);
    const css = existsSync(`${root}dist/${name}/main.css`) ? '<link rel="stylesheet" href="main.css">' : '';
    await writeFile(
      `${root}dist/${name}/index.html`,
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name}</title><style>body{margin:0;font:12px Arial;color:#333}</style>${css}</head><body><main><h1>${name}</h1><div id="chart" style="width:800px;height:400px"></div></main>${script}</body></html>`,
    );
    await mkdir(`${root}dist/size`, { recursive: true });
    await bundle(name, `${root}src/${name}.svelte`, `${root}dist/size/${name}`, [/^svelte($|\/)/]);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await buildAll();
