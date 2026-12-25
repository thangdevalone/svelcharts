// The same line chart in svelcharts and in other libraries for Svelte, measured with four tools that others made.
// Usage: node run.mjs [playwright] [size-limit] [lighthouse] [tachometer], all of them by default.
import { execFile, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';
import { buildAll, libraries } from './build.mjs';
import { serve } from './serve.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const names = Object.keys(libraries);
const tools = process.argv.slice(2);
const isWanted = (tool) => tools.length === 0 || tools.includes(tool);
const versionOf = (name) =>
  JSON.parse(
    readFileSync(`${root}${name === 'svelcharts' ? '../packages' : 'node_modules'}/${name}/package.json`, 'utf8'),
  ).version;
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const round = (value) => Number(value.toFixed(1));
const launch = (args = []) => chromium.launch({ ...(process.env.CI ? {} : { channel: 'chrome' }), args });

const file = `${root}results.json`;
let results = {};
try {
  results = JSON.parse(readFileSync(file, 'utf8'));
} catch {
  // The first run.
}
results.versions = {
  svelte: versionOf('svelte'),
  ...Object.fromEntries(names.map((name) => [name, versionOf(libraries[name].package)])),
  playwright: versionOf('playwright'),
  'size-limit': versionOf('size-limit'),
  lighthouse: versionOf('lighthouse'),
  tachometer: versionOf('tachometer'),
};

const save = () => writeFileSync(file, `${JSON.stringify(results, null, 2)}\n`);
/** For a quick look whether everything works. */
const isQuick = 'QUICK' in process.env;

await buildAll();
const { origin, close } = await serve();

/** How long the main thread is busy, as the DevTools of Chrome count it. Every run is a new page. */
async function measureWithPlaywright() {
  const browser = await launch();
  results.chrome = browser.version().split('.')[0];
  async function busy(name, points, act) {
    const page = await browser.newPage({ viewport: { width: 1000, height: 600 } });
    const session = await page.context().newCDPSession(page);
    await session.send('Performance.enable');
    const taskTime = async () =>
      (await session.send('Performance.getMetrics')).metrics.find(({ name }) => name === 'TaskDuration').value * 1000;
    await page.goto(`${origin}/${name}/?wait&points=${points}`);
    await page.waitForFunction(() => 'bench' in window);
    const time = await act(page, taskTime);
    await page.close();
    return time;
  }
  const spent = async (page, taskTime, act) => {
    const start = await taskTime();
    await act();
    await page.evaluate(() => window.bench.untilQuiet());
    return (await taskTime()) - start;
  };
  const draw = (page, taskTime) => spent(page, taskTime, () => page.evaluate(() => window.bench.draw()));
  const tests = {
    'draw 1,000': [1000, 9, draw],
    'draw 10,000': [10_000, 9, draw],
    'update 1,000': [
      1000,
      9,
      async (page, taskTime) => {
        await draw(page, taskTime);
        return spent(page, taskTime, () => page.evaluate(() => window.bench.update(7)));
      },
    ],
    'pointer 10,000': [
      10_000,
      5,
      async (page, taskTime) => {
        await draw(page, taskTime);
        const move = (i) => page.mouse.move(100 + ((i * 53) % 650), 200 + (i % 40));
        for (let i = 0; i < 10; i++) await move(i);
        const start = await taskTime();
        for (let i = 0; i < 60; i++) {
          await move(i);
          await page.evaluate(() => new Promise(requestAnimationFrame));
        }
        return ((await taskTime()) - start) / 60;
      },
    ],
  };
  results.playwright = {};
  for (const [test, [points, runs, act]] of Object.entries(tests)) {
    const values = Object.fromEntries(names.map((name) => [name, []]));
    // In turns, so that a slow moment of the computer hits everyone.
    for (let run = 0; run < (isQuick ? 1 : runs); run++)
      for (const name of names) values[name].push(await busy(name, points, act));
    results.playwright[test] = Object.fromEntries(names.map((name) => [name, round(median(values[name]))]));
  }
  await browser.close();
  console.table(results.playwright);
}

/** What a visitor downloads for the chart, without Svelte. */
function measureWithSizeLimit() {
  const config = names.map((name) => ({ name, path: `size/${name}/main.{js,css}`, gzip: true }));
  writeFileSync(`${root}dist/.size-limit.json`, JSON.stringify(config));
  const output = execFileSync(process.execPath, [`${root}node_modules/size-limit/bin.js`, '--json'], {
    cwd: `${root}dist`,
  });
  results['size-limit'] = Object.fromEntries(JSON.parse(output).map(({ name, size }) => [name, round(size / 1000)]));
  console.table(results['size-limit']);
}

/** The page with 10,000 points on the phone that Lighthouse imitates, with its default settings. */
async function measureWithLighthouse() {
  const port = 9333;
  const browser = await launch([`--remote-debugging-port=${port}`]);
  const values = Object.fromEntries(names.map((name) => [name, []]));
  for (let run = 0; run < (isQuick ? 1 : 9); run++) {
    for (const name of names) {
      const { lhr } = await lighthouse(`${origin}/${name}/?points=10000`, {
        port,
        onlyCategories: ['performance'],
        logLevel: 'error',
      });
      values[name].push({
        score: Math.round(lhr.categories.performance.score * 100),
        blocked: lhr.audits['total-blocking-time'].numericValue,
      });
    }
  }
  await browser.close();
  results.lighthouse = Object.fromEntries(
    names.map((name) => [
      name,
      {
        score: median(values[name].map(({ score }) => score)),
        'blocking time': Math.round(median(values[name].map(({ blocked }) => blocked))),
      },
    ]),
  );
  console.table(results.lighthouse);
}

/** Time until the line can be seen, with the interval that is right in 95 of 100 cases. */
async function measureWithTachometer() {
  const config = `${root}dist/tachometer.json`;
  const output = `${root}dist/tachometer-results.json`;
  writeFileSync(
    config,
    JSON.stringify({
      sampleSize: isQuick ? 2 : 50,
      timeout: 0,
      benchmarks: names.map((name) => ({
        name,
        url: `${origin}/${name}/?points=10000`,
        browser: { name: 'chrome', headless: true },
        measurement: { mode: 'performance', entryName: 'draw' },
      })),
    }),
  );
  // Not in one go with this process, which serves the pages.
  await promisify(execFile)(
    process.execPath,
    [
      '--import',
      new URL('./npm-on-windows.mjs', import.meta.url).href,
      `${root}node_modules/tachometer/bin/tach.js`,
      '--config',
      config,
      '--json-file',
      output,
    ],
    {
      cwd: root,
      maxBuffer: 2 ** 26,
    },
  );
  results.tachometer = Object.fromEntries(
    JSON.parse(readFileSync(output, 'utf8')).benchmarks.map(({ name, mean }) => [
      name,
      { low: round(mean.low), high: round(mean.high) },
    ]),
  );
  console.table(results.tachometer);
}

try {
  for (const [tool, measure] of Object.entries({
    'size-limit': measureWithSizeLimit,
    playwright: measureWithPlaywright,
    lighthouse: measureWithLighthouse,
    tachometer: measureWithTachometer,
  })) {
    if (!isWanted(tool)) continue;
    await measure();
    if (!isQuick) save();
  }
} finally {
  close();
}
