// Draws the pictures that links to the website show elsewhere: title and logo from the built site, next to a picture of
// og/. Run it after a build, when a title or a picture has changed: node scripts/og.mjs
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const build = `${root}build/`;
/** Which picture goes with which page, by the end of its path. All others have the building blocks. */
const art = {
  bar: 'bars',
  bars: 'bars',
  line: 'line',
  lines: 'line',
  animation: 'line',
  axes: 'line',
  labels: 'line',
  zoom: 'line',
  area: 'area',
  areas: 'area',
  pie: 'pie',
  pies: 'pie',
  radar: 'radar',
  radial: 'rings',
  accessibility: 'rings',
  scatter: 'bubbles',
  distribution: 'bubbles',
  heatmap: 'heatmap',
  heatmaps: 'heatmap',
  finance: 'candles',
  candles: 'candles',
  maps: 'globe',
  diagrams: 'flow',
  migrate: 'flow',
  ssr: 'flow',
  more: 'tiles',
  charts: 'tiles',
  legend: 'tiles',
  tooltip: 'tooltip',
  events: 'tooltip',
  mcp: 'tooltip',
  styling: 'swatches',
  themes: 'swatches',
  customising: 'swatches',
  performance: 'stream',
  sizing: 'frames',
  examples: 'frames',
};
const titleOf = (html) =>
  /<title>([^<]+)</
    .exec(html)[1]
    .replace(/ \| svelcharts.*$/, '')
    .replace(/(: |, with |, in ).*$/, '');

const paths = readdirSync(build, { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('/index.html') && !file.startsWith('docs/api/'))
  .map((file) => file.replace('/index.html', ''));
paths.push('docs/api');

const font = readdirSync(`${build}_app/immutable/assets`).find((file) => file.startsWith('geist-latin-wght'));
const dataOf = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
const fontData = dataOf(`${build}_app/immutable/assets/${font}`, 'font/woff2');
const logo = readFileSync(`${root}static/favicon.svg`, 'utf8').replace(/<style>.*?<\/style>/, '');

const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
mkdirSync(`${root}static/og`, { recursive: true });
for (const path of paths) {
  const title = titleOf(readFileSync(`${build}${path}/index.html`, 'utf8'));
  const name = art[path.split('/').at(-1)] ?? 'blocks';
  const picture = dataOf(`${root}og/${name}.jpg`, 'image/jpeg');
  await page.setContent(`<style>
    @font-face { font-family: Geist; src: url(${fontData}); font-weight: 100 900; }
    body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #fff; color: #14161f; font-family: Geist; }
    img { position: absolute; inset: 0; width: 1200px; height: 630px; object-fit: cover; }
    header { position: absolute; left: 72px; top: 64px; display: flex; align-items: center; gap: 16px;
      font-size: 40px; font-weight: 650; letter-spacing: -0.03em; }
    header svg { width: 52px; height: 52px; }
    h1 { position: absolute; left: 72px; bottom: 62px; width: 480px; margin: 0; font-weight: 700; line-height: 0.98;
      letter-spacing: -0.05em; text-wrap: balance; }
  </style><img src="${picture}" style="left: ${name === 'frames' ? 70 : 20}px"><header>${logo}svelcharts</header><h1>${title}</h1>`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const heading = document.querySelector('h1');
    // As large as four lines and the longest word allow.
    for (let size = 82; size > 40; size -= 2) {
      heading.style.fontSize = `${size}px`;
      if (heading.offsetHeight <= size * 0.98 * 4 && heading.offsetHeight < 380 && heading.scrollWidth <= 480) break;
    }
  });
  writeFileSync(
    `${root}static/og/${path.replaceAll('/', '-')}.jpg`,
    await page.screenshot({ type: 'jpeg', quality: 82 }),
  );
}
await browser.close();
console.log(`${paths.length} pictures`);
