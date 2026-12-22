// Compares svelcharts with Recharts 3.11.3 in Chrome: main thread time of production builds, and bundle size.
// Usage: node bench/run.mjs [cpu slowdown, default 4]
import { readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { chromium } from 'playwright';
import { build } from 'vite';

const slowdown = Number(process.argv[2] ?? 4);
const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'dist/bench');
const library = (path) => join(root, '../svelcharts/src/lib', path);

const bundle = async (name, input, external = []) => {
  await build({
    root,
    configFile: false,
    logLevel: 'error',
    plugins: [svelte()],
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: {
      alias: [
        { find: '#collect', replacement: library('state/collect.browser.ts') },
        { find: /^svelcharts$/, replacement: library('index.ts') },
      ],
      dedupe: ['svelte'],
    },
    build: {
      outDir: join(output, name),
      emptyOutDir: true,
      rolldownOptions: {
        input,
        external,
        preserveEntrySignatures: 'strict',
        output: { entryFileNames: 'main.js', codeSplitting: false },
      },
    },
  });
  return readFile(join(output, name, 'main.js'));
};

await rm(output, { recursive: true, force: true });
const sources = join(output, 'sources');
await mkdir(sources, { recursive: true });
const parts = {
  'LineChart + Line': ['LineChart', 'Line'],
  typical: ['LineChart', 'Line', 'XAxis', 'YAxis', 'CartesianGrid', 'Tooltip', 'Legend', 'ResponsiveContainer'],
};
const sizeOf = async (library, names, external) => {
  const file = join(sources, `${library}-${names.length}.js`);
  await writeFile(file, `export { ${names.join(', ')} } from '${library}';\n`);
  return `${(gzipSync(await bundle(`${library}-${names.length}`, file, external)).length / 1000).toFixed(1)} KB`;
};
const sizes = {};
for (const [name, names] of Object.entries(parts)) {
  sizes[name] = {
    svelcharts: await sizeOf('svelcharts', names, [/^svelte/]),
    recharts: await sizeOf('recharts', names, [/^react($|\/|-dom)/]),
  };
}
console.log('\nBundle, gzip, without Svelte or React');
console.table(sizes);

await Promise.all(['svelcharts', 'recharts'].map((name) => bundle(name, join(root, `bench/${name}.ts`))));
const server = createServer(async (request, response) => {
  const name = request.url.split('/')[1];
  if (request.url.endsWith('.js')) {
    response.writeHead(200, { 'content-type': 'text/javascript' }).end(await readFile(join(output, name, 'main.js')));
  } else {
    response
      .writeHead(200, { 'content-type': 'text/html' })
      .end(`<!doctype html><body style="font:12px Arial"><script type="module" src="/${name}/main.js"></script>`);
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const cases = [
  ['mount', 1000, false, 9],
  ['mount', 1000, true, 7],
  ['mount', 10_000, false, 5],
  ['hover', 1000, false, 3],
  ['hover', 10_000, false, 3],
  ['animation', 10_000, false, 3],
];
const results = {};
try {
  for (const [name, points, dot, runs] of cases) {
    const row = {};
    for (const library of ['svelcharts', 'recharts']) {
      const page = await browser.newPage();
      const session = await page.context().newCDPSession(page);
      await session.send('Performance.enable');
      await page.exposeFunction('taskTime', async () => {
        const { metrics } = await session.send('Performance.getMetrics');
        return metrics.find((metric) => metric.name === 'TaskDuration').value * 1000;
      });
      await page.goto(`http://127.0.0.1:${server.address().port}/${library}/`);
      await page.waitForFunction(() => 'bench' in window);
      await page.evaluate(() => window.bench('mount', 200, true, 3)); // warm up
      await session.send('Emulation.setCPUThrottlingRate', { rate: slowdown });
      const values = await page.evaluate((args) => window.bench(...args), [name, points, dot, runs]);
      row[library] = Number(median(values).toFixed(1));
      await page.close();
    }
    row.ratio = Number((row.svelcharts / row.recharts).toFixed(2));
    results[`${name}, ${points} points${dot ? ', dots' : ''}`] = row;
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`\nMain thread milliseconds, median, CPU slowed down ${slowdown}x (hover and animation: per frame)`);
console.table(results);
