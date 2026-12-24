// Compares svelcharts with Recharts 3.11.3 in Chrome: main thread time of production builds, and bundle size.
// Then it measures what only svelcharts has: maps, globes and drawing on a server. The numbers go to bench/results.json.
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
        { find: /^svelcharts\/map$/, replacement: library('map/index.ts') },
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
/** Name for people, what happens, which chart, how many entries, with dots, and how often. */
const cases = [
  ['Line, 1,000 points', 'mount', 'line', 1000, false, 9],
  ['Line with dots, 1,000 points', 'mount', 'line', 1000, true, 7],
  ['Line, 10,000 points', 'mount', 'line', 10_000, false, 5],
  ['Bars, 500', 'mount', 'bars', 500, false, 7],
  ['3 stacked areas, 1,000 points each', 'mount', 'areas', 1000, false, 7],
  ['Scatter, 1,000 points', 'mount', 'scatter', 1000, false, 5],
  ['Pie, 60 slices', 'mount', 'pie', 60, false, 9],
  ['New data for a line, 1,000 points', 'update', 'line', 1000, false, 5],
  ['New data for 200 bars', 'update', 'bars', 200, false, 5],
  ['Pointer over 1,000 points, per frame', 'hover', 'line', 1000, false, 3],
  ['Pointer over 10,000 points, per frame', 'hover', 'line', 10_000, false, 3],
  ['Entrance of 10,000 points, per frame', 'animation', 'line', 10_000, false, 3],
];
const own = [
  ['Dot map of the world', 'mount', 'dotMap', 0, false, 7],
  ['Map of all countries', 'mount', 'countries', 0, false, 7],
  ['Globe', 'mount', 'globe', 0, false, 7],
  ['Globe that turns, per frame', 'frames', 'globe', 0, false, 5],
  ['Map with 12 comets, per frame', 'frames', 'flow', 12, false, 5],
  ['Heatmap, 1,000 fields', 'mount', 'heatmap', 1000, false, 5],
];
const results = {};
const ownResults = {};
async function measure(library, [, action, kind, count, dot, runs]) {
  const page = await browser.newPage();
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  await page.exposeFunction('taskTime', async () => {
    const { metrics } = await session.send('Performance.getMetrics');
    return metrics.find((metric) => metric.name === 'TaskDuration').value * 1000;
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/${library}/`);
  await page.waitForFunction(() => 'bench' in window);
  await page.evaluate(([name, points]) => window.bench('mount', name, points, false, 3), [kind, Math.min(count, 200)]); // warm up
  await session.send('Emulation.setCPUThrottlingRate', { rate: slowdown });
  const values = await page.evaluate((args) => window.bench(...args), [action, kind, count, dot, runs]);
  await page.close();
  return Number(median(values).toFixed(1));
}
try {
  for (const row of cases) {
    const [svelcharts, recharts] = [await measure('svelcharts', row), await measure('recharts', row)];
    results[row[0]] = { svelcharts, recharts, 'times faster': Number((recharts / svelcharts).toFixed(1)) };
  }
  for (const row of own) ownResults[row[0]] = { svelcharts: await measure('svelcharts', row) };
} finally {
  await browser.close();
  server.close();
}
console.log(`\nMain thread milliseconds, median, CPU slowed down ${slowdown}x`);
console.table(results);

// The library as it is published, without a browser.
const engine = await import(new URL('../../svelcharts/dist/legacy/server/engine.js', import.meta.url).href).catch(
  () => {},
);
if (engine) {
  const draw = (chart, props, ...children) => {
    const part = new engine.Part(engine[chart], { width: 800, height: 400, ...props });
    for (const [name, own] of children) part.add(new engine.Part(engine[name], own));
    return engine.renderPart(part);
  };
  const data = Array.from({ length: 1000 }, (_, i) => ({ name: `n${i}`, uv: (i * 37) % 97 }));
  const drawings = {
    'On a server: line with 1,000 points': () =>
      draw(
        'LineChart',
        { data },
        ['XAxis', { dataKey: 'name' }],
        ['YAxis', {}],
        ['Line', { dataKey: 'uv', dot: false }],
      ),
    'On a server: dot map': () => draw('MapChart', {}, ['MapDots', {}]),
  };
  for (const [name, run] of Object.entries(drawings)) {
    const times = Array.from({ length: 30 }, () => {
      const start = performance.now();
      run();
      return performance.now() - start;
    });
    // Not slowed down, and without the first ones, which compile the code.
    ownResults[name] = { svelcharts: Number(median(times.slice(10)).toFixed(1)) };
  }
}
console.log('\nOnly in svelcharts, milliseconds (on a server without slowdown)');
console.table(ownResults);
await writeFile(
  join(root, 'bench/results.json'),
  `${JSON.stringify({ slowdown, sizes, results, own: ownResults }, null, 2)}\n`,
);
