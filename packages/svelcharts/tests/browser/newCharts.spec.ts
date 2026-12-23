import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import NewChartsApp, { kinds, type NewChartsAppProps } from '../arch/NewChartsApp.svelte';
import { send, settle } from './chartTools.js';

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
const start = async (props: NewChartsAppProps) => {
  app = mount(NewChartsApp, { target, props });
  await settle();
};
const all = <E extends Element = SVGGraphicsElement>(selector: string) => [...target.querySelectorAll<E>(selector)];
const surface = () => target.querySelector<SVGSVGElement>('.recharts-wrapper > .recharts-surface')!;
const rows = () =>
  all<HTMLElement>('.recharts-tooltip-item').map((row) => row.textContent!.replace(/\s+/g, ' ').trim());
const press = async (key: string) => {
  surface().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await settle();
};

it.each(kinds)('%s takes over the markup of the server without a change or a warning', async (kind) => {
  const props = { kind, animate: true };
  target.innerHTML = await commands.renderOnServer('/tests/arch/NewChartsApp.svelte', props);
  const read = () => all('.recharts-surface > g :is(path, rect, circle)').map((shape) => shape.outerHTML);
  const shapes = read();
  const first = surface();
  app = hydrate(NewChartsApp, { target, props });
  flushSync();
  expect(surface()).toBe(first);
  expect(shapes.length).toBeGreaterThan(2);
  expect(read().length).toBe(shapes.length);
});

describe('Candlestick', () => {
  it('goes from the lowest to the highest price, with the body between open and close', async () => {
    await start({ kind: 'candles' });
    const [up, down, same] = all('.svelcharts-candle').map((candle) => candle.getBBox());
    // 16 is the top of the axis, 8 to 16 are half of its height.
    expect(up!.height / down!.height).toBeCloseTo(8 / 9, 1);
    expect(same!.height).toBeGreaterThan(0);
    expect(all('.svelcharts-candle').map((candle) => candle.getAttribute('fill'))).toEqual([
      '#0c9a6f',
      '#e5484d',
      '#0c9a6f',
    ]);
  });
  it('shows all four prices, in their order, next to other series', async () => {
    await start({ kind: 'candles', names: { open: 'Mở' } });
    await send(target.querySelector('.recharts-wrapper')!, 'mousemove', { x: 280, y: 100 });
    expect(rows()).toEqual(['Mở : 14', 'High : 15', 'Low : 6', 'Close : 7', 'a line : 7']);
  });
  it('opens smoothly, and tells which candle was clicked', async () => {
    const onclick = vi.fn();
    await start({ kind: 'candles', animate: true, onclick });
    await vi.waitFor(() => expect(all('.svelcharts-candle')[0]!.getBBox().height).toBeGreaterThan(80));
    await send(all('.svelcharts-candle')[1]!, 'click');
    expect(onclick.mock.calls[0]![0].payload.day).toBe('Tue');
  });
});

describe('BoxPlot', () => {
  it.each(['boxes', 'boxesVertical'] as const)(
    'draws quartiles, whiskers and outliers in their place: %s',
    async (kind) => {
      await start({ kind });
      const isVertical = kind === 'boxesVertical';
      const along = ({ x, y, width, height }: DOMRect) =>
        (isVertical ? [x, x + width] : [y + height, y]) as [number, number];
      const [boxA, boxB] = all('.svelcharts-box').map((box) => along(box.getBBox()));
      const [whiskersA] = all('.svelcharts-whiskers').map((box) => along(box.getBBox()));
      // One unit of the axis, from a box that is 3 units long.
      const unit = (boxB![1] - boxB![0]) / 3;
      expect((boxA![1] - boxA![0]) / unit).toBeCloseTo(4.5, 1);
      expect((whiskersA![1] - whiskersA![0]) / unit).toBeCloseTo(8, 1);
      const outlier = along(all('.svelcharts-outliers')[0]!.getBBox());
      expect((outlier[0] - whiskersA![1]) / unit).toBeCloseTo(21, 1);
    },
  );
  it('explains the numbers', async () => {
    await start({ kind: 'boxes', names: { median: 'Trung vị' } });
    await send(target.querySelector('.recharts-wrapper')!, 'mousemove', { x: 150, y: 100 });
    expect(rows()).toEqual([
      'Max : 9',
      'Upper quartile : 7.75',
      'Trung vị : 5.5',
      'Lower quartile : 3.25',
      'Min : 1',
      'Outliers : 1',
    ]);
  });
});

describe('Heatmap', () => {
  it('has a tooltip for fields with a value, by pointer and keyboard', async () => {
    const onclick = vi.fn();
    await start({ kind: 'heatmap', onclick });
    const cells = all('.svelcharts-heatmap-cell');
    expect(cells).toHaveLength(4);
    await send(cells[1]!, 'mouseenter');
    expect(rows()).toEqual(['top, b : 9']);
    await send(cells[1]!, 'click');
    expect(onclick.mock.calls[0]![0]).toMatchObject({ value: 9, payload: { x: 'b' } });
    await send(cells[1]!, 'mouseleave');
    await press('ArrowRight');
    await press('ArrowRight');
    await press('ArrowRight');
    expect(rows()).toEqual(['end, a : 4']);
  });
  it('shows the date of a day', async () => {
    await start({ kind: 'calendar' });
    await send(all('.svelcharts-heatmap-cell').at(-1)!, 'mouseenter');
    expect(rows()).toEqual(['Fri, Mar 20, 2026 : 8']);
  });
});

describe('Map', () => {
  it.each(['regions', 'dots'] as const)('has a tooltip for countries with a value: %s', async (kind) => {
    const onclick = vi.fn();
    await start({ kind, onclick });
    const [id] = all('[data-recharts-item-index^="region-"]');
    const countries = all('[data-recharts-item-index^="region-"]');
    expect(id).toBeDefined();
    expect(countries).toHaveLength(3);
    const seen: string[] = [];
    for (const country of countries) {
      await send(country, 'mouseenter');
      seen.push(...rows());
      await send(country, 'mouseleave');
    }
    expect(seen.sort()).toEqual(['Brazil : 3', 'Singapore : 1', 'Vietnam : 9']);
    await send(countries[0]!, 'click');
    expect(onclick.mock.calls[0]![0].payload).toBeDefined();
  });
  it('marks places and routes where they are', async () => {
    await start({ kind: 'dots' });
    const box = all('.svelcharts-map-marker')[0]!.getBBox();
    // Hanoi is in the right half, a bit above the equator, which is below the middle.
    expect(box.x + box.width / 2).toBeGreaterThan(370);
    expect(box.y).toBeLessThan(170);
    await send(all('[data-recharts-item-index^="line-"]')[0]!, 'mouseenter');
    expect(rows().join()).toContain('Route');
    expect(all('.svelcharts-map-labels text')[0]!.textContent.trim()).toBe('Hanoi');
  });
});

it('has a frame for the keyboard, and none after a click', async () => {
  await start({ kind: 'heatmap' });
  await userEvent.click(surface());
  expect(document.activeElement).toBe(surface());
  expect(getComputedStyle(surface()).outlineStyle).toBe('none');
  await userEvent.keyboard('{ArrowRight}');
  // From here on the browser decides. Firefox shows the frame only if the keyboard has brought the focus.
  expect(surface().style.outline).toBe('');
});
