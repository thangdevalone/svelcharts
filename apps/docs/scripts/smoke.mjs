// Opens every page of the built site on a phone and on a desktop: no errors, no broken links, nothing too wide, and
// the examples react.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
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

const server = await preview({ root, preview: { port: 0 }, logLevel: 'error' });
const origin = `http://localhost:${server.httpServer.address().port}`;
const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });

async function visit(size, visited) {
  const page = await browser.newPage({ viewport: size });
  let path;
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(`${path}: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`${path}: ${error.message}`));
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
  await page.waitForTimeout(300);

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
  await page.locator('#OwnLegend button').first().focus();
  await page.keyboard.press('Enter');
  expect(
    'the own legend',
    (await kept.count()) === 2 && (await page.locator('#OwnLegend .recharts-wrapper button').count()) === 3,
  );
  expect(
    'its focus',
    await page
      .locator('#OwnLegend button')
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

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.locator('#Threshold summary').click();
  await page.locator('#Threshold .code button').last().click();
  await page.waitForTimeout(100);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect('copying the code', copied.includes('useCartesianScale'));

  // The menu and the code work before any script has run.
  const plain = await browser.newPage({ viewport: { width: 375, height: 812 }, javaScriptEnabled: false });
  await plain.goto(`${origin}/examples/`);
  await plain.getByText('Find an example').click();
  await plain.locator('.small').getByRole('link', { name: 'Brush', exact: true }).click();
  expect('a link without JavaScript', plain.url().endsWith('#BrushChart'));
  await plain.locator('#BrushChart summary').click();
  expect('the code without JavaScript', await plain.locator('#BrushChart pre').isVisible());
  await plain.close();
  await page.close();
}

async function tryPlayground() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${origin}/`, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const form = page.getByRole('form', { name: 'Change the chart' });
  const panel = page
    .locator('.chart')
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

const half = Math.ceil(paths.length / 2);
await Promise.all([
  visit({ width: 375, height: 812 }, paths.slice(0, half)),
  visit({ width: 375, height: 812 }, paths.slice(half)),
  visit({ width: 1280, height: 900 }, paths.slice(0, half)),
  visit({ width: 1280, height: 900 }, paths.slice(half)),
  use(),
  tryPlayground(),
]);
await browser.close();
await server.close();

if (problems.length > 0) {
  console.error([...new Set(problems)].join('\n'));
  process.exit(1);
}
console.log(`Website: ${paths.length} pages without errors, on a phone and on a desktop.`);
process.exit(0);
