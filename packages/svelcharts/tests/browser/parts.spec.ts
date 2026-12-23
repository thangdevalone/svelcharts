import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import { darkPalette, darkTheme, emptyTheme, interpolate, lightPalette, lightTheme } from 'svelcharts-src/index.js';
import PartsApp, { type PartsAppProps } from '../arch/PartsApp.svelte';
import { readTooltip, send, settle } from './chartTools.js';

let target: HTMLElement;
let app: Record<string, unknown> | undefined;

beforeEach(() => {
  target = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  if (app) unmount(app);
  app = undefined;
  target.remove();
});
const start = async (props: PartsAppProps = {}) => {
  app = mount(PartsApp, { target, props });
  await settle();
};
const find = (selector: string) => target.querySelector(selector)!;
/** What a shape is painted with: the kind of the definition and its plain colour, or the attribute. */
function paintOf(selector: string): string {
  const fill = find(selector).getAttribute('fill')!;
  const definition = /^url\(#(.+)\)$/.exec(fill);
  if (!definition) return fill;
  const element = document.getElementById(definition[1]!)!;
  const color =
    element.querySelector('rect')?.getAttribute('fill') ?? element.firstElementChild!.getAttribute('stop-color');
  return `${element.localName} ${color}`;
}

it('gradients and patterns fill the parts around the series too', async () => {
  await start();
  const paints = {
    '.recharts-cartesian-grid-bg': 'linearGradient crimson',
    '.recharts-cartesian-gridstripes-horizontal > rect': 'pattern teal',
    '.recharts-line-dot': 'pattern teal',
    '.recharts-reference-area-rect': 'pattern teal',
    '.recharts-reference-dot-dot': 'linearGradient crimson',
    '.recharts-brush > rect': 'pattern teal',
    '.recharts-polar-grid-concentric-polygon': 'linearGradient crimson',
    '.recharts-radar-polygon path': 'pattern teal',
    '.recharts-treemap-depth-1 .recharts-rectangle': 'pattern teal',
    '.recharts-sankey-node': 'pattern teal',
    '.recharts-sankey-nodes g:last-child .recharts-sankey-node': 'linearGradient crimson',
    '.recharts-sunburst .recharts-sector': 'linearGradient crimson',
  };
  expect(Object.fromEntries(Object.keys(paints).map((selector) => [selector, paintOf(selector)]))).toEqual(paints);
  // All dots share what they are filled with.
  expect(target.querySelectorAll('.recharts-line-dots pattern')).toHaveLength(1);
});

it('takes them over from the server', async () => {
  target.innerHTML = await commands.renderOnServer('/tests/arch/PartsApp.svelte', {});
  const [tile, count] = [
    find('.recharts-treemap-depth-1 .recharts-rectangle'),
    target.querySelectorAll('pattern').length,
  ];
  expect(paintOf('.recharts-treemap-depth-1 .recharts-rectangle')).toBe('pattern teal');
  app = hydrate(PartsApp, { target, props: {} });
  flushSync();
  expect(find('.recharts-treemap-depth-1 .recharts-rectangle')).toBe(tile);
  expect(target.querySelectorAll('pattern')).toHaveLength(count);
});

it('handlers of legend entries, bars and ticks receive the item, its index and the event', async () => {
  const log = vi.fn();
  await start({ log });
  const entry = find('.mixed .legend-item-1');
  entry.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  entry.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  entry.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'pen' }));
  const touch = (selector: string) => {
    const event = Object.assign(new Event('touchstart', { bubbles: true }), { touches: [{}] });
    target.querySelectorAll(selector)[1]!.dispatchEvent(event);
  };
  touch('.recharts-bar-rectangle');
  touch('.recharts-cartesian-axis-tick-label');
  expect(log.mock.calls).toEqual([
    ['click', 'uv', 1, 'click'],
    ['dblclick', 'uv', 1, 'dblclick'],
    ['pointer', 'uv', 1, 'pen'],
    ['bar', 'B', 1, 1],
    ['tick', 'B', 1, 1],
  ]);
});

it('a legend of your own knows where it is', async () => {
  await start({ ownLegend: true });
  expect(find('.place').textContent).toBe('top center');
});

it('useTheme returns the theme that the chart uses', async () => {
  await start();
  expect(find('.theme').textContent).toBe('none');
  unmount(app!);
  await start({ around: lightTheme });
  expect(find('.theme').textContent).toBe(lightPalette[0]);
  unmount(app!);
  await start({ around: lightTheme, theme: darkTheme });
  expect(find('.theme').textContent).toBe(darkPalette[0]);
});

it('emptyTheme leaves the look to the browser', async () => {
  await start({ theme: emptyTheme });
  const bar = find('.recharts-bar-rectangle path');
  expect([bar.getAttribute('fill'), bar.getAttribute('stroke')]).toEqual([null, null]);
});

it('a sankey shows the value of dataKey in its tooltip', async () => {
  await start();
  await send(find('.recharts-sankey-links > g'), 'mouseenter');
  expect(readTooltip(find('.flows'))).toMatch(/A - B\s*:\s*70/);
});

it('draws a registered symbol', async () => {
  await start();
  expect(find('.slab').getAttribute('d')).toBe('M-15,-1h30v2h-30Z');
});

it('interpolates numbers, and jumps to what is none', () => {
  expect([interpolate(10, 20, 0.5), interpolate(null, 20, 0.5), interpolate(10, null, 0.5)]).toEqual([15, 20, null]);
});
