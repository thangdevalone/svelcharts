// Installs the packed library in apps with Svelte 3, 4 and 5, and uses svelcharts/legacy there. Svelte 5 has charts of
// its own, but an app that has just moved to it still imports the old ones.
// SKIP_BUILD=1 packs the library as it is.
import { exec, spawn } from 'node:child_process';
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const library = join(root, 'packages/svelcharts');

const versions = {
  'Svelte 3': {
    preprocess: '@sveltejs/kit/vite',
    packages: {
      svelte: '3.59.2',
      '@sveltejs/kit': '1.30.4',
      vite: '4.5.14',
      'svelte-check': '3.8.6',
      typescript: '5.4.5',
    },
  },
  'Svelte 4': {
    preprocess: '@sveltejs/vite-plugin-svelte',
    packages: {
      svelte: '4.2.20',
      '@sveltejs/kit': '2.21.0',
      '@sveltejs/vite-plugin-svelte': '3.1.2',
      vite: '5.4.21',
      'svelte-check': '3.8.6',
      typescript: '5.4.5',
    },
  },
  'Svelte 5': {
    preprocess: '@sveltejs/vite-plugin-svelte',
    packages: {
      svelte: '5.58.1',
      '@sveltejs/kit': '2.21.0',
      '@sveltejs/vite-plugin-svelte': '5.0.3',
      vite: '6.3.5',
      'svelte-check': '4.2.1',
      typescript: '5.8.3',
    },
  },
};

const run = async (cwd, command) => {
  try {
    return await promisify(exec)(command, { cwd, maxBuffer: 1e7 });
  } catch (error) {
    throw new Error(`${command} failed\n${error.stdout}\n${error.stderr}`, { cause: error });
  }
};

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

async function serve(cwd, port, args) {
  const child = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', ...args, '--port', `${port}`, '--strictPort'],
    {
      cwd,
      stdio: 'pipe',
    },
  );
  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  const url = `http://localhost:${port}/`;
  for (let attempt = 0; attempt < 100 && child.exitCode === null; attempt++) {
    const answer = await fetch(url).catch(() => undefined);
    if (answer) return { url, stop: () => child.kill() };
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  child.kill();
  throw new Error(`vite did not start\n${output}`);
}

async function usePage(browser, name, url) {
  const hasOwnParts = !name.startsWith('Svelte 5');
  const bars = hasOwnParts ? '#bars .peg' : '#bars .recharts-bar-rectangle path';
  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  await plain.goto(url);
  const count = (page, selector) => page.locator(selector).count();
  assert((await count(plain, '#lines .recharts-line-curve')) === 1, `${name}: the server drew no line`);
  assert((await count(plain, '#lines .recharts-cartesian-grid-horizontal line')) > 2, `${name}: no grid on the server`);
  assert((await count(plain, bars)) === 3, `${name}: the server did not draw the own shapes`);
  assert((await count(plain, '#new .svelcharts-candle')) === 2, `${name}: the server drew no candles`);
  assert((await count(plain, '#new .svelcharts-box')) === 2, `${name}: the server drew no box plot`);
  assert((await count(plain, '#new .svelcharts-map-marker')) === 1, `${name}: the server drew no map`);
  await context.close();

  const page = await browser.newPage();
  const messages = [];
  page.on('console', (message) => {
    if (['warning', 'error'].includes(message.type())) messages.push(message.text());
  });
  page.on('pageerror', (error) => messages.push(error.stack));
  // The dev server may find more dependencies to prepare during the first visit, and reload the page.
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  messages.length = 0;
  await page.goto(url, { waitUntil: 'networkidle' });

  const until = async (what, test) => {
    for (let i = 0; i < 40; i++) {
      if (await test()) return;
      await page.waitForTimeout(50);
    }
    throw new Error(`${name}: ${what} does not work\n${messages.join('\n')}`);
  };
  const lines = page.locator('#lines .recharts-line-curve');
  await until('mounting', async () => (await lines.count()) === 1 && (await count(page, bars)) === 3);

  await page.locator('#lines .recharts-wrapper > svg').focus();
  await page.keyboard.press('ArrowRight');
  await until('the tooltip', async () =>
    /Feb.*visits : 300/s.test(await page.locator('#lines .recharts-default-tooltip').textContent()),
  );
  await page.locator('#bars .recharts-wrapper').hover({ position: { x: 200, y: 100 } });
  if (hasOwnParts)
    await until('the own tooltip', async () => (await page.locator('#bars .card').textContent()) === 'Feb: 90');
  await page.locator('#bars .recharts-wrapper').click({ position: { x: 200, y: 100 } });
  await until('a click', async () => (await page.locator('output').textContent()) === 'yes');

  await page.locator('#change').click();
  await until('changing props', async () => (await lines.getAttribute('stroke')) === 'blue');
  await until('changing data', async () => (await count(page, bars)) === 4);
  await page.locator('#add').click();
  await until('adding a line', async () => (await lines.count()) === 2);
  // The new line stands before the other one, and is drawn below it.
  assert((await lines.nth(1).getAttribute('stroke')) === 'blue', `${name}: the added line is in the wrong place`);
  await page.locator('#remove').click();
  await until('removing a chart', async () => (await count(page, '#lines')) === 0);
  assert(messages.length === 0, `${name}: console output\n${messages.join('\n')}`);
  await page.close();
}

const directory = await mkdtemp(join(tmpdir(), 'svelcharts-legacy-'));
const servers = [];
let browser;
try {
  if (!process.env.SKIP_BUILD) await run(library, 'pnpm build');
  await run(library, `pnpm pack --pack-destination "${directory}"`);
  const tarball = (await readdir(directory)).find((file) => file.endsWith('.tgz'));
  browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });

  await Promise.all(
    Object.entries(versions).map(async ([name, { preprocess, packages }], i) => {
      const app = join(directory, `app${i}`);
      await cp(join(root, 'fixtures/consumers/legacy'), app, { recursive: true });
      const manifest = JSON.parse(await readFile(join(app, 'package.json'), 'utf8'));
      manifest.devDependencies = { ...packages, svelcharts: `file:../${tarball}` };
      await writeFile(join(app, 'package.json'), JSON.stringify(manifest));
      const config = await readFile(join(app, 'svelte.config.js'), 'utf8');
      await writeFile(join(app, 'svelte.config.js'), config.replace('PREPROCESS', preprocess));
      if (name === 'Svelte 5') {
        // Its components have another shape, which svg() and html() do not know.
        const page = join(app, 'src/routes/+page.svelte');
        const text = await readFile(page, 'utf8');
        await writeFile(page, text.replace('content={html(Card)}', '').replace('shape={svg(Peg)}', ''));
      }
      await run(app, 'pnpm install --ignore-workspace --prefer-offline --config.strict-dep-builds=false');
      await run(app, 'pnpm check');
      await run(app, 'pnpm build');
      const started = await Promise.all([serve(app, 4310 + i * 2, ['dev']), serve(app, 4311 + i * 2, ['preview'])]);
      servers.push(...started);
      await usePage(browser, `${name}, dev`, started[0].url);
      await usePage(browser, `${name}, production`, started[1].url);
      console.log(`${name}: types, server rendering, updates and own parts work in dev and production.`);
    }),
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  for (const { stop } of servers) stop();
  if (process.env.KEEP) console.log(directory);
  else await rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
