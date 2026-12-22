// Packs the library, installs it in a copy of a real SvelteKit app outside the workspace, and uses it there.
import { exec, spawn } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const library = join(root, 'packages/svelcharts');

const pnpm = async (cwd, ...args) => {
  try {
    // pnpm is a .cmd file on Windows, which only a shell can start. Quotes are for spaces in the temporary path.
    return await promisify(exec)(`pnpm ${args.map((arg) => `"${arg}"`).join(' ')}`, { cwd, maxBuffer: 1e7 });
  } catch (error) {
    throw new Error(`pnpm ${args.join(' ')} failed\n${error.stdout}\n${error.stderr}`, { cause: error });
  }
};

const freePort = async () => {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  server.close();
  await once(server, 'close');
  return port;
};

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

/** Starts a node script and waits for it to answer. Returns its address and a function that stops it. */
async function serve(cwd, script, args, port, env) {
  const child = spawn(process.execPath, [script, ...args], { cwd, env: { ...process.env, ...env }, stdio: 'pipe' });
  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  const url = `http://127.0.0.1:${port}`;
  const stop = async () => {
    if (child.exitCode === null && child.kill()) await once(child, 'exit');
  };
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) break;
    if (
      await fetch(url).then(
        () => true,
        () => false,
      )
    )
      return { url, stop };
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await stop();
  throw new Error(`${script} did not start\n${output}`);
}

// Runs in the page. Attribute order is ignored, because a node that is built again may order them differently.
const readMarkup = () => {
  const markup = (node) => {
    const attributes = [...node.attributes].map(({ name, value }) => ` ${name}="${value}"`).sort();
    const children = [...node.childNodes].map((child) =>
      child.nodeType === 1 ? markup(child) : child.nodeType === 3 ? child.data.trim() : '',
    );
    return `<${node.nodeName}${attributes.join('')}>${children.join('')}</>`;
  };
  return [...document.querySelectorAll('svg, .mini-chart')].map(markup).join('\n');
};

/**
 * The same markup, except that numbers may differ by a few pixels: the server estimates the width of text, the browser
 * measures it, and a label at the edge moves a little.
 */
function isSameDrawing(a, b) {
  const number = /-?\d+(?:\.\d+)?/g;
  const [numbersA, numbersB] = [a.match(number) ?? [], b.match(number) ?? []];
  return (
    a.replace(number, '#') === b.replace(number, '#') &&
    numbersA.every((value, i) => Math.abs(Number(value) - Number(numbersB[i])) <= 5)
  );
}

async function checkPage(browser, mode, url, interact) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const withoutScripts = await context.newPage();
  await withoutScripts.goto(url);
  const serverMarkup = await withoutScripts.evaluate(readMarkup);
  await context.close();
  assert(/<path/i.test(serverMarkup), `${mode} ${url}: the server rendered no drawing`);
  assert(!/NaN|undefined/.test(serverMarkup), `${mode} ${url}: invalid numbers\n${serverMarkup}`);

  const page = await browser.newPage();
  const messages = [];
  page.on('console', (message) => {
    if (['warning', 'error'].includes(message.type())) messages.push(message.text());
  });
  page.on('pageerror', (error) => messages.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  const hydrated = await page.evaluate(readMarkup);
  let i = 0;
  while (i < hydrated.length && hydrated[i] === serverMarkup[i]) i++;
  const around = (markup) => markup.slice(Math.max(0, i - 200), i + 200);
  assert(
    isSameDrawing(hydrated, serverMarkup),
    `${mode} ${url}: hydration changed the markup\n${around(serverMarkup)}\n---\n${around(hydrated)}`,
  );
  await interact(page);
  assert(messages.length === 0, `${mode} ${url}: console output\n${messages.join('\n')}`);
  await page.close();
}

const app = await mkdtemp(join(tmpdir(), 'svelcharts-consumer-'));
const servers = [];
let browser;
try {
  await pnpm(library, 'build');
  await pnpm(library, 'pack', '--pack-destination', app);
  const tarball = (await readdir(app)).find((file) => file.endsWith('.tgz'));

  await cp(join(root, 'fixtures/consumers/kit'), app, {
    recursive: true,
    filter: (path) => !/node_modules|\.svelte-kit/.test(path),
  });
  await cp(join(library, 'tests/arch'), join(app, 'src/arch'), { recursive: true });
  const manifest = JSON.parse(await readFile(join(app, 'package.json'), 'utf8'));
  manifest.dependencies = { svelcharts: `file:./${tarball}` };
  await writeFile(join(app, 'package.json'), JSON.stringify(manifest, null, 2));
  await pnpm(app, 'install', '--ignore-workspace', '--prefer-offline');

  const installed = join(app, 'node_modules/svelcharts');
  for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'dist/index.d.ts', 'dist/index.js']) {
    assert((await readFile(join(installed, file), 'utf8')).length > 0, `${file} is missing from the package`);
  }

  await pnpm(app, 'check');
  await pnpm(app, 'build');

  const bundleContains = async (side, text) => {
    const directory = join(app, 'build', side);
    const files = (await readdir(directory, { recursive: true })).filter((file) => file.endsWith('.js'));
    return (await Promise.all(files.map((file) => readFile(join(directory, file), 'utf8')))).some((c) =>
      c.includes(text),
    );
  };
  assert(await bundleContains('server', '-collect'), 'the collect pass is missing from the server bundle');
  assert(!(await bundleContains('client', '-collect')), 'the server-only collect pass is in the client bundle');

  const [devPort, prodPort] = [await freePort(), await freePort()];
  servers.push(
    ...(await Promise.all([
      serve(app, 'node_modules/vite/bin/vite.js', ['dev', '--host', '127.0.0.1', '--port', `${devPort}`], devPort),
      serve(app, 'build/index.js', [], prodPort, { HOST: '127.0.0.1', PORT: `${prodPort}` }),
    ])),
  );
  browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });

  const checkApp = (mode, { url }) =>
    Promise.all([
      checkPage(browser, mode, `${url}/`, async (page) => {
        await page.locator('circle').click();
        assert((await page.locator('circle').getAttribute('r')) === '6', `${mode}: the click handler did not run`);
      }),
      checkPage(browser, mode, `${url}/chart`, async (page) => {
        await page.locator('.recharts-wrapper > svg').focus();
        await page.keyboard.press('ArrowRight');
        const text = await page.locator('.recharts-default-tooltip').textContent();
        assert(/Feb.*visits : 300/s.test(text), `${mode}: the tooltip shows "${text}"`);
      }),
      checkPage(browser, mode, `${url}/layers`, async (page) => {
        await page.getByRole('button').click();
        const keys = await page.locator('.line').evaluateAll((lines) => lines.map((line) => line.dataset.key));
        assert(keys.join() === 'uv,amt,pv,uv,amt,pv', `${mode}: wrong order after adding a line: ${keys}`);
      }),
    ]);
  await Promise.all([checkApp('dev', servers[0]), checkApp('production', servers[1])]);
  // The release workflow publishes exactly the file that was tested here.
  if (process.env.TARBALL_DIR) await cp(join(app, tarball), join(process.env.TARBALL_DIR, tarball));
  console.log('Consumer app: types, build, server rendering, hydration and updates work in dev and production.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await Promise.all(servers.map(({ stop }) => stop()));
  await rm(app, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
