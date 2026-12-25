// Opens every page of the built site on a phone and on a desktop: no errors, no broken links, nothing too wide, and
// the examples react.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as playwright from 'playwright';
import { preview } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const build = `${root}build`;
const paths = readdirSync(build, { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('index.html'))
  .map((file) => `/${file.replace('index.html', '')}`);
const problems = [];

const html = new Map(paths.map((path) => [path, readFileSync(`${build}${path}index.html`, 'utf8')]));
for (const [path, text] of html) {
  for (const [, href] of text.matchAll(/href="([^"]+)"/g)) {
    if (!/^[/#]/.test(href) || /\.\w+$/.test(href)) continue;
    const { pathname, hash } = new URL(href, `http://site${path}`);
    const target = html.get(pathname);
    if (!target || (hash && !target.includes(`id="${hash.slice(1)}"`))) problems.push(`${path}: broken link ${href}`);
  }
}

// What search engines read: every page says what it is about, in its own words.
const used = new Map();
for (const [path, text] of html) {
  const expect = (what, isTrue) => isTrue || problems.push(`${path}: ${what}`);
  const [head, body] = text.split('</head>');
  const title = /<title>([^<]+)</.exec(head)?.[1] ?? '';
  const description = /name="description" content="([^"]+)"/.exec(head)?.[1] ?? '';
  for (const words of [title, description]) {
    expect(`the same title or description as ${used.get(words)}`, !used.has(words));
    used.set(words, path);
  }
  expect('a title of 20 to 75 letters', title.length >= 20 && title.length <= 75);
  expect('a description of at least 50 letters', description.length >= 50);
  for (const name of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card'])
    expect(name, head.includes(`="${name}"`));
  const picture = new URL(/property="og:image" content="([^"]+)"/.exec(head)[1]).pathname;
  expect(`no picture ${picture}, see scripts/og.mjs`, existsSync(build + picture));
  expect('its own address', new URL(/rel="canonical" href="([^"]+)"/.exec(head)[1]).pathname === path);
  const levels = [
    ...body
      .split('<main')[1]
      .split('</main>')[0]
      .matchAll(/<h([1-6])\b/g),
  ].map((match) => +match[1]);
  expect('one h1', levels.filter((level) => level === 1).length === 1);
  expect('headings without a gap', !levels.some((level, i) => i > 0 && level > levels[i - 1] + 1));
  const facts = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(text)?.[1] ?? '{}');
  expect('structured data', facts['@graph']?.length > 0);
  // Google reads no further.
  expect('less than 2 MB', Buffer.byteLength(text) < 2_000_000);
}

const server = await preview({ root, preview: { port: 0 }, logLevel: 'error' });
const origin = `http://localhost:${server.httpServer.address().port}`;
// BROWSER=firefox or BROWSER=webkit runs the test there.
const { BROWSER: engine = 'chromium', CI } = process.env;
const browser = await playwright[engine].launch(engine === 'chromium' && !CI ? { channel: 'chrome' } : {});

async function visit(size, visited) {
  const page = await browser.newPage({ viewport: size });
  let path;
  page.on('console', (message) => {
    // Firefox says this when the page is left while a map still loads its fine borders.
    if (message.text().includes('Loading failed for the module')) return;
    // Says only that the machine is slow.
    if (message.text().includes('was preloaded using link preload but not used within a few seconds')) return;
    if (['error', 'warning'].includes(message.type())) problems.push(`${path}: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`${path}: ${error.message}`));
  // A file that is missing, which Firefox and the others tell in different words.
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${path}: ${response.status()} for ${response.url()}`);
  });
  for (path of visited) {
    await page.goto(origin + path, { waitUntil: 'load' });
    await page.waitForTimeout(150);
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (extra > 0) problems.push(`${path}: ${extra}px too wide at ${size.width}px`);
  }
  await page.close();
}

async function use() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const expect = (what, isTrue) => isTrue || problems.push(`/examples/: ${what} does not work`);
  await page.goto(`${origin}/examples/`, { waitUntil: 'load' });
  // Charts start when they come into view.
  const asleep = await page.evaluate(async () => {
    const found = [];
    for (const card of document.querySelectorAll('section[id]')) {
      card.scrollIntoView({ block: 'center' });
      const isAwake = () => card.querySelector('.recharts-wrapper')?.checkVisibility({ visibilityProperty: true });
      for (let i = 0; i < 200 && !isAwake(); i++) await new Promise((resolve) => setTimeout(resolve, 25));
      if (!isAwake()) found.push(card.id);
    }
    return found;
  });
  expect(`starting ${asleep.join(', ')}`, asleep.length === 0);
  await page.waitForTimeout(500);

  const chart = (id) => page.locator(`#${id} .recharts-wrapper`);
  await chart('CustomTooltip').hover({ position: { x: 200, y: 100 } });
  await page.waitForTimeout(200);
  expect('the tooltip', await page.locator('#CustomTooltip .card').isVisible());

  await chart('ClickPoint').click({ position: { x: 90, y: 100 } });
  expect('a click', (await page.locator('#ClickPoint strong').textContent()) === 'Home');

  const lines = page.locator('#LegendToggle .recharts-line-curve');
  expect('the legend', (await lines.count()) === 3);
  await page.locator('#LegendToggle .recharts-legend-item').first().click();
  expect('hiding a line', (await lines.count()) === 2);

  await page.locator('#Simple svg.recharts-surface[tabindex]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(200);
  expect('the keyboard', (await page.locator('#Simple .recharts-tooltip-label').textContent()) === 'Feb');
  await page.locator('#Bubbles .recharts-scatter-symbol').first().hover();
  await page.waitForTimeout(200);
  const values = await page.locator('#Bubbles .recharts-tooltip-wrapper').textContent();
  expect('the tooltip of a point', values?.includes('82'));
  // With a real pointer: tests of the library can only imitate its capture.
  const days = page.locator('#BrushChart .recharts-xAxis-tick-labels').first();
  const [before, handle] = [await days.textContent(), page.locator('#BrushChart .recharts-brush-traveller').first()];
  await handle.scrollIntoViewIfNeeded();
  const { x, y, height } = await handle.boundingBox();
  await page.mouse.move(x + 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x - 150, y - 40, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  const after = await days.textContent();
  expect('the brush', after !== before);
  await page.mouse.move(x, y, { steps: 3 });
  expect('letting go of the brush', (await days.textContent()) === after);

  await page
    .locator('#SyncedCharts .recharts-wrapper')
    .first()
    .hover({ position: { x: 200, y: 60 } });
  await page.waitForTimeout(200);
  const tips = await page.locator('#SyncedCharts .recharts-tooltip-label').allTextContents();
  expect('synchronising', tips.length === 2 && tips[0] !== '' && tips[0] === tips[1]);

  const kept = page.locator('#OwnLegend .recharts-line-curve');
  await page.locator('#OwnLegend .chart button').first().focus();
  await page.keyboard.press('Enter');
  expect(
    'the own legend',
    (await kept.count()) === 2 && (await page.locator('#OwnLegend .recharts-wrapper button').count()) === 3,
  );
  expect(
    'its focus',
    await page
      .locator('#OwnLegend .chart button')
      .first()
      .evaluate((node) => node === document.activeElement),
  );

  const bars = page.locator('#Controls .recharts-bar-rectangle');
  await page.locator('#Controls select').selectOption({ label: '7 days' });
  expect('choosing a period', (await bars.count()) === 7);
  await page.locator('#Controls input[value=line]').check();
  expect(
    'choosing a line',
    (await bars.count()) === 0 && (await page.locator('#Controls .recharts-line-curve').count()) === 1,
  );

  await page.locator('#RoundedBars .recharts-bar-rectangle').first().hover();
  await page.waitForTimeout(100);
  expect('the active bar', (await page.locator('#RoundedBars .recharts-active-bar').count()) === 1);
  const gradient = await page.locator('#GradientArea linearGradient').getAttribute('id');
  const fill = await page.locator('#GradientArea .recharts-area-area').getAttribute('fill');
  expect('the gradient', fill === `url(#${gradient})`);

  // Only Chromium lets a test read the real clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text) => (window.copied = text) } });
  });
  await page.locator('#Threshold').getByRole('button', { name: 'View code' }).click();
  await page.locator('dialog[open] .code button').last().click();
  await page.waitForTimeout(100);
  const copied = await page.evaluate(() => window.copied);
  expect('copying the code', copied.includes('useCartesianScale'));

  // The menu works before any script has run.
  const plain = await browser.newPage({ viewport: { width: 375, height: 812 }, javaScriptEnabled: false });
  await plain.goto(`${origin}/examples/`);
  await plain.getByText('Find an example').click();
  await plain.locator('.small').getByRole('link', { name: 'Brush', exact: true }).click();
  expect('a link without JavaScript', plain.url().endsWith('#BrushChart'));
  await plain.close();
  await page.close();
}

async function tryPlayground() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${origin}/`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const card = page.locator('#BarInteractive');
  // It starts when it comes into view.
  await card.scrollIntoViewIfNeeded();
  await card.locator('.recharts-bar-rectangle').first().waitFor();
  await page.waitForTimeout(1200);
  const [first] = await card
    .locator('.recharts-bar-rectangle path')
    .evaluateAll((bars) => bars.map((b) => b.getAttribute('d')));
  await card.getByRole('button', { name: /Orders/ }).click();
  await page.waitForTimeout(1800);
  if ((await card.locator('.recharts-bar-rectangle path').first().getAttribute('d')) === first)
    problems.push('/: the interactive chart does not change');
  const fill = () =>
    card
      .locator('.recharts-bar-rectangle path')
      .first()
      .evaluate((bar) => getComputedStyle(bar).fill);
  const colour = await fill();
  await page.getByRole('button', { name: 'Violet' }).click();
  if ((await fill()) === colour) problems.push('/: choosing a colour does not work');
  await card
    .locator('.recharts-wrapper')
    .last()
    .hover({ position: { x: 300, y: 100 } });
  await page.waitForTimeout(500);
  if (!(await card.locator('.svelcharts-tooltip-card').isVisible())) problems.push('/: no tooltip');
  await card.getByRole('button', { name: 'View code' }).click();
  await page.locator('dialog[open] pre').first().waitFor();
  if ((await page.locator('dialog[open]').textContent())?.includes('--chart-1') !== true)
    problems.push('/: the colours are missing in the code');
  await page.locator('dialog[open]').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Svelte 3 and 4' }).click();
  if ((await page.getByText("'svelcharts/legacy'").count()) !== 1) problems.push('/: no code for Svelte 4');

  const form = page.getByRole('form', { name: 'Change the chart' });
  const panel = page
    .locator('.playground .chart')
    .filter({ has: page.locator('.recharts-wrapper') })
    .first();
  const expectShapes = async (what, selector, count) => {
    // Shapes appear one after the other while a chart draws itself.
    let found;
    for (let i = 0; i < 20 && found !== count; i++) {
      await page.waitForTimeout(150);
      found = await panel.locator(selector).count();
    }
    if (found !== count) problems.push(`/: ${what} shows ${found} of ${count} shapes`);
  };
  await expectShapes('the bar chart', '.recharts-bar-rectangle', 12);
  await form.getByText('Stacked').click();
  await expectShapes('the stacked bar chart', '.recharts-bar-rectangle', 12);
  await form.getByText('Area', { exact: true }).click();
  await expectShapes('the area chart', '.recharts-area-area', 2);
  await form.getByText('Stacked').click();
  await expectShapes('the area chart without a stack', '.recharts-area-area', 2);
  await form.getByText('Bar', { exact: true }).click();
  await form.getByText('Donut', { exact: true }).click();
  await expectShapes('the donut', '.recharts-pie-sector', 3);
  await form.getByText('Bar', { exact: true }).click();
  await expectShapes('the bar chart, back again', '.recharts-bar-rectangle', 12);
  await page.close();
}

/** Swipes with touches that the browser handles like those of a finger. Only Chromium can make them. */
async function swipe() {
  const context = await browser.newContext({ ...playwright.devices['Pixel 7'] });
  const page = await context.newPage();
  const session = await context.newCDPSession(page);
  const send = (type, x, y) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const drag = async (from, to, isReleased = true) => {
    await send('touchStart', ...from);
    for (let i = 1; i <= 8; i++) {
      await send('touchMove', from[0] + ((to[0] - from[0]) * i) / 8, from[1] + ((to[1] - from[1]) * i) / 8);
      await page.waitForTimeout(25);
    }
    if (isReleased) await send('touchEnd');
    await page.waitForTimeout(300);
  };
  const expect = (what, isTrue) => isTrue || problems.push(`/examples/ on a phone: ${what} does not work`);

  await page.goto(`${origin}/`);
  await page.goto(`${origin}/examples/`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const chart = page.locator('#Simple .recharts-wrapper');
  await page.locator('#Simple').scrollIntoViewIfNeeded();
  await chart.waitFor();
  await chart.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const { x, y, width } = await chart.boundingBox();
  await drag([x + 80, y + 100], [x + width - 40, y + 104], false);
  expect('the tooltip under a finger', (await chart.locator('.recharts-tooltip-label').textContent()) === 'Jun');
  await send('touchEnd');
  await page.waitForTimeout(800);
  expect('staying on the page after a swipe', page.url().endsWith('/examples/'));
  const before = await page.evaluate(() => scrollY);
  await drag([x + 150, y + 200], [x + 150, y + 40]);
  expect('scrolling the page over a chart', (await page.evaluate(() => scrollY)) > before + 50);

  const handle = page.locator('#BrushChart .recharts-brush-traveller').first();
  await page.locator('#BrushChart').scrollIntoViewIfNeeded();
  await handle.waitFor();
  await handle.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const box = await handle.boundingBox();
  const first = await handle.getAttribute('aria-valuetext');
  await drag([box.x + 14, box.y + 20], [box.x - 80, box.y + 22]); // beside the narrow handle
  expect('moving the brush', (await handle.getAttribute('aria-valuetext')) !== first);
  await context.close();
}

/** Charts to copy must look right on a small phone too: no text is cut off, covers another, or leaves its tile. */
async function fit(width, visited) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  for (const path of visited) {
    await page.goto(origin + path, { waitUntil: 'load' });
    await page.waitForTimeout(200);
    const wrong = await page.evaluate(async () => {
      const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
      // Charts are drawn when they come into view.
      for (let y = 0; y < document.body.scrollHeight; y += 700) {
        scrollTo(0, y);
        await wait(35);
      }
      await wait(500);
      const found = [];
      for (const svg of document.querySelectorAll('.recharts-wrapper > svg')) {
        const name = svg.closest('article[id], section[id]')?.id ?? svg.querySelector('title')?.textContent ?? '';
        const all = svg.getBoundingClientRect();
        // The box around a text on a curve says nothing about where its letters are.
        const texts = [...svg.querySelectorAll('text:not(:has(textPath))')]
          .filter((text) => text.textContent.trim() && text.checkVisibility({ opacityProperty: true }))
          .map((text) => [text.textContent.trim(), text.getBoundingClientRect()]);
        const isIn = (a, b, by) =>
          a.left >= b.left - by && a.right <= b.right + by && a.top >= b.top - by && a.bottom <= b.bottom + by;
        const tiles = name.startsWith('Treemap')
          ? [...svg.querySelectorAll('rect')].map((rect) => rect.getBoundingClientRect())
          : undefined;
        for (const [i, [text, box]] of texts.entries()) {
          if (!isIn(box, all, 4)) found.push(`${name}: "${text}" is cut off`);
          if (tiles && !tiles.some((tile) => isIn(box, tile, 1))) found.push(`${name}: "${text}" leaves its tile`);
          for (const [other, around] of texts.slice(i + 1)) {
            const x = Math.min(box.right, around.right) - Math.max(box.left, around.left);
            const y = Math.min(box.bottom, around.bottom) - Math.max(box.top, around.top);
            if (x > 2 && y > 5) found.push(`${name}: "${text}" and "${other}" cover each other`);
          }
        }
      }
      return found;
    });
    problems.push(...wrong.map((text) => `${path} at ${width}px, ${text}`));
  }
  await page.close();
}

const charts = paths.filter((path) => path === '/' || path === '/examples/' || path.startsWith('/charts/'));
const half = Math.ceil(paths.length / 2);
await Promise.all([
  visit({ width: 375, height: 812 }, paths.slice(0, half)),
  visit({ width: 375, height: 812 }, paths.slice(half)),
  visit({ width: 1280, height: 900 }, paths.slice(0, half)),
  visit({ width: 1280, height: 900 }, paths.slice(half)),
  use(),
  tryPlayground(),
  ...(engine === 'chromium' ? [swipe()] : []),
]);
// Afterwards, because many pages at once are too much for a small computer.
if (engine === 'chromium') await Promise.all([320, 390, 1280].map((width) => fit(width, charts)));
await browser.close();
await server.close();

if (problems.length > 0) {
  console.error([...new Set(problems)].join('\n'));
  process.exit(1);
}
console.log(`Website: ${paths.length} pages without errors, on a phone and on a desktop.`);
process.exit(0);
