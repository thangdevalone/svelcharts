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
  // Ctrl belongs to the wheel here, or to a shortcut of the browser.
  await userEvent.keyboard('{Control>}');
  expect(getComputedStyle(surface()).outlineStyle).toBe('none');
  await userEvent.keyboard('{/Control}{ArrowRight}');
  // From here on the browser decides. Firefox shows the frame only if the keyboard has brought the focus.
  expect(surface().style.outline).toBe('');
  // This moves the real mouse. Left where it is, it would be on top of a chart of the next test.
  await userEvent.hover(document.documentElement, { position: { x: 1, y: innerHeight - 2 } });
});

describe('a map that can be zoomed', () => {
  const wrapper = () => target.querySelector<HTMLElement>('.recharts-wrapper')!;
  const marker = () => {
    const { x, y, width, height } = all('.svelcharts-map-marker')[0]!.getBBox();
    return { x: x + width / 2, y: y + height / 2, size: width };
  };
  const pointer = async (type: string, id: number, x: number, y: number) => {
    const { left, top } = wrapper().getBoundingClientRect();
    const init = { bubbles: true, pointerId: id, clientX: left + x, clientY: top + y, button: 0, pointerType: 'touch' };
    wrapper().dispatchEvent(new PointerEvent(type, init));
    await settle();
  };
  /** Returns where the marker is before the fingers let go. After that the map changes its shape by itself. */
  const pinch = async (from: number, to: number) => {
    await pointer('pointerdown', 1, 250 - from, 150);
    await pointer('pointerdown', 2, 250 + from, 150);
    for (let i = 1; i <= 4; i++) {
      await pointer('pointermove', 1, 250 - from - ((to - from) * i) / 4, 150);
      await pointer('pointermove', 2, 250 + from + ((to - from) * i) / 4, 150);
    }
    const held = marker();
    await pointer('pointerup', 1, 250 - to, 150);
    await pointer('pointerup', 2, 250 + to, 150);
    return held;
  };
  /** Until the map has become flat, or is bent again. */
  const bend = () => new Promise((resolve) => setTimeout(resolve, 700));
  const land = () => target.querySelector('.svelcharts-map-land')!.getAttribute('d')!;

  it('zooms with two fingers around the point between them, and draws finer dots afterwards', async () => {
    await start({ kind: 'dots', zoomable: true });
    expect(wrapper().style.touchAction).toBe('pan-y');
    const before = marker();
    const dots = land();
    const after = await pinch(30, 60);
    expect((after.x - 250) / (before.x - 250)).toBeCloseTo(2, 1);
    expect((after.y - 150) / (before.y - 150)).toBeCloseTo(2, 1);
    expect(after.size).toBeCloseTo(before.size);
    // From now on a finger moves the map and not the page.
    expect(wrapper().style.touchAction).toBe('none');
    await vi.waitFor(() => expect(land()).not.toBe(dots));
    expect(target.querySelector('.svelcharts-map-dots')!.getAttribute('transform')).toBeNull();
  });
  it('becomes flat when the reader zooms, and is bent again as a whole', async () => {
    await start({ kind: 'regions', zoomable: true });
    const first = marker();
    const zoomed = await pinch(30, 60);
    // Hanoi is far from the middle, where the sides lean. In a flat map it is somewhere else.
    await vi.waitFor(() => expect(Math.abs(marker().x - zoomed.x)).toBeGreaterThan(5));
    await pinch(100, 10);
    await bend();
    expect(marker().x).toBeCloseTo(first.x, 0);
    expect(marker().y).toBeCloseTo(first.y, 0);
  });
  it('keeps the place below the pointer while it becomes flat', async () => {
    await start({ kind: 'dots', zoomable: true });
    const { x, y } = marker();
    const { left, top } = wrapper().getBoundingClientRect();
    for (let i = 0; i < 2; i++)
      wrapper().dispatchEvent(
        new WheelEvent('wheel', { cancelable: true, ctrlKey: true, deltaY: -60, clientX: left + x, clientY: top + y }),
      );
    await bend();
    // The pointer is at whole pixels, which the zoom of 6 makes larger.
    expect(Math.abs(marker().x - x)).toBeLessThan(7);
    expect(Math.abs(marker().y - y)).toBeLessThan(7);
  });
  it('keeps Hoàng Sa and Trường Sa large on a map of dots', async () => {
    await start({ kind: 'dots', zoomable: true });
    const { x, y } = marker();
    const { left, top } = wrapper().getBoundingClientRect();
    wrapper().dispatchEvent(
      new WheelEvent('wheel', { cancelable: true, ctrlKey: true, deltaY: -60, clientX: left + x, clientY: top + y }),
    );
    await bend();
    const d = target.querySelector('.svelcharts-map-islands')!.getAttribute('d')!;
    expect(d.match(/M/g)!.length).toBeGreaterThan(4);
    expect(Number(/a([\d.]+),/.exec(d)![1])).toBeGreaterThanOrEqual(1.7);
  });
  it('gets finer borders when the reader comes close, and forgets a tooltip whose country is gone', async () => {
    await start({ kind: 'regions', zoomable: true });
    const vietnam = () =>
      all('[data-recharts-item-index="region-VNM"] path, path[data-recharts-item-index="region-VNM"]')[0]!.getAttribute(
        'd',
      )!;
    const simple = vietnam();
    await send(all('[data-recharts-item-index="region-BRA"]')[0]!, 'mouseenter');
    const { x, y } = marker();
    for (let i = 0; i < 8; i++) {
      const { left, top } = wrapper().getBoundingClientRect();
      wrapper().dispatchEvent(
        new WheelEvent('wheel', {
          bubbles: true,
          cancelable: true,
          ctrlKey: true,
          deltaY: -60,
          clientX: left + x,
          clientY: top + y,
        }),
      );
    }
    await settle();
    await vi.waitFor(() => expect(vietnam().length).toBeGreaterThan(simple.length * 5), { timeout: 5000 });
    expect(all('[data-recharts-item-index="region-BRA"]')).toHaveLength(0);
    expect(rows()).toEqual([]);
  });
  it('moves with one finger only after zooming in, and never beyond its edge', async () => {
    await start({ kind: 'regions', zoomable: true });
    const swipe = async (dx: number) => {
      await pointer('pointerdown', 1, 250, 150);
      await pointer('pointermove', 1, 250 + dx, 150);
      await pointer('pointerup', 1, 250 + dx, 150);
    };
    const first = marker();
    await swipe(-60);
    expect(marker()).toEqual(first);
    await pinch(30, 60);
    await bend();
    const zoomed = marker();
    await swipe(-30);
    expect(marker().x).toBeCloseTo(zoomed.x - 30);
    await swipe(-5000);
    const edge = marker();
    await swipe(-5000);
    expect(marker()).toEqual(edge);
    // All the way out, everything is where it was.
    await pinch(100, 10);
    await bend();
    expect(marker().x).toBeCloseTo(first.x);
    expect(wrapper().style.touchAction).toBe('pan-y');
  });
  it('does not take a drag for a click', async () => {
    const onclick = vi.fn();
    await start({ kind: 'regions', zoomable: true, onclick });
    await send(all('[data-recharts-item-index^="region-"]')[0]!, 'click');
    expect(onclick).toHaveBeenCalledTimes(1);
    await pinch(30, 60);
    await bend();
    const country = all('[data-recharts-item-index^="region-"]')[0]!;
    await pointer('pointerdown', 1, 250, 150);
    await pointer('pointermove', 1, 200, 150);
    await pointer('pointerup', 1, 200, 150);
    await send(country, 'click');
    expect(onclick).toHaveBeenCalledTimes(1);
    await send(country, 'click');
    expect(onclick).toHaveBeenCalledTimes(2);
  });
  it('has buttons for everybody else, and leaves the wheel to the page', async () => {
    await start({ kind: 'dots', zoomable: true });
    const [zoomIn, zoomOut] = all<HTMLButtonElement>('.svelcharts-map-zoom button');
    expect(zoomOut!.disabled).toBe(true);
    const before = marker();
    zoomIn!.click();
    await vi.waitFor(() => expect(zoomOut!.disabled).toBe(false));
    await vi.waitFor(() => expect((marker().x - 250) / (before.x - 250)).toBeCloseTo(2, 1));
    const wheel = (ctrlKey: boolean) => {
      const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: -50, ctrlKey });
      wrapper().dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel(false)).toBe(false);
    expect(wheel(true)).toBe(true);
  });
});

describe('Globe', () => {
  const wrapper = () => target.querySelector<HTMLElement>('.recharts-wrapper')!;
  const marker = () => all('.svelcharts-map-marker')[0]?.getBBox();
  const drag = async (dx: number, dy = 0) => {
    const { left, top } = wrapper().getBoundingClientRect();
    const fire = async (type: string, x: number, y: number) => {
      const init = { bubbles: true, pointerId: 1, button: 0, clientX: left + x, clientY: top + y };
      wrapper().dispatchEvent(new PointerEvent(type, init));
      await settle();
    };
    await fire('pointerdown', 250, 150);
    for (let i = 1; i <= 4; i++) await fire('pointermove', 250 + (dx * i) / 4, 150 + (dy * i) / 4);
    // Held still before it is let go, so that it does not go on turning.
    await new Promise((resolve) => setTimeout(resolve, 120));
    await fire('pointerup', 250 + dx, 150 + dy);
  };

  it('has the place that it is turned to in the middle, and hides what is behind', async () => {
    await start({ kind: 'globe' });
    const box = marker()!;
    // Hanoi, at 105.8° E and 21° N, on a ball that is turned to 105° and 15°.
    expect(box.x + box.width / 2).toBeCloseTo(252, -1);
    expect(box.y + box.height / 2).toBeLessThan(150);
    const ids = all('[data-recharts-item-index^="region-"]').map((region) => region.dataset.rechartsItemIndex);
    expect(ids).toContain('region-VNM');
    expect(ids).not.toContain('region-BRA');
  });
  it.each(['globe', 'globeDots'] as const)('turns by hand, and shows the other side: %s', async (kind) => {
    await start({ kind });
    const before = marker()!;
    await drag(30);
    expect(marker()!.x).toBeGreaterThan(before.x + 15);
    await drag(140);
    await drag(140);
    expect(marker()).toBeUndefined();
    expect(all('[data-recharts-item-index="region-BRA"]')).toHaveLength(1);
  });
  it('keeps its tooltip with the country, until that is behind', async () => {
    await start({ kind: 'globe' });
    await send(all('[data-recharts-item-index="region-VNM"]')[0]!, 'mouseenter');
    expect(rows()).toEqual(['Vietnam : 9']);
    await drag(20);
    expect(rows()).toEqual(['Vietnam : 9']);
    await drag(140);
    await drag(140);
    expect(rows()).toEqual([]);
  });
  it('turns by itself', async () => {
    await start({ kind: 'globe', animate: true });
    const before = marker()!.x;
    await vi.waitFor(() => expect(Math.abs((marker()?.x ?? 999) - before)).toBeGreaterThan(3));
  });
});

describe('what travels along the lines of a map', () => {
  const flows = () => [...target.querySelectorAll<SVGGElement>('.svelcharts-map-flow')];
  /** Where the head of a comet or the first dot is, as a share of the line or in pixels. */
  const offsets = (group: SVGGElement) =>
    [...group.children].map((path) => {
      const { strokeDashoffset, strokeDasharray } = getComputedStyle(path);
      return parseFloat(strokeDasharray) - parseFloat(strokeDashoffset);
    });
  const freeze = (group: SVGGElement, share: number) => {
    for (const animation of group.getAnimations({ subtree: true })) {
      const { iterations, duration, delay } = animation.effect!.getComputedTiming();
      if (iterations !== Infinity) continue;
      animation.pause();
      // One round later, because a time below 0 is before the beginning.
      animation.currentTime = delay! + (1 + share) * Number(duration);
    }
  };

  it.each(['comet', 'dots', 'dashes'] as const)('is hidden until it moves, and stays on its line: %s', async (flow) => {
    await start({ kind: 'dots', animate: true, flow });
    expect(flows()).toHaveLength(1);
    const line = target.querySelector('.svelcharts-map-line')!.getAttribute('d');
    for (const path of flows()[0]!.children) expect(path.getAttribute('d')).toBe(line);
    await vi.waitFor(() => expect(Number(getComputedStyle(flows()[0]!).opacity)).toBe(1));
  });
  it('a comet keeps its tail behind its head, from the start to beyond the end', async () => {
    await start({ kind: 'regions', animate: true, flow: true });
    const [group] = flows();
    freeze(group!, 0);
    for (const head of offsets(group!)) expect(head).toBeCloseTo(0, 3);
    freeze(group!, 0.5);
    const heads = offsets(group!);
    expect(heads[0]).toBeGreaterThan(0.4);
    for (const head of heads) expect(head).toBeCloseTo(heads[0]!, 2);
  });
  it('goes back, or both ways', async () => {
    await start({ kind: 'regions', animate: true, flow: 'comet', flowDirection: 'both' });
    const [, back] = flows();
    expect(flows()).toHaveLength(2);
    const starts = () => [...back!.children].map((path) => -parseFloat(getComputedStyle(path).strokeDashoffset));
    freeze(back!, 0.0001);
    for (const at of starts()) expect(at).toBeCloseTo(1, 2);
    freeze(back!, 0.999);
    for (const at of starts()) expect(at).toBeLessThan(0);
  });
  it('there is nothing without animation', async () => {
    await start({ kind: 'dots', animate: false, flow: true });
    expect(flows()).toHaveLength(0);
    expect(target.querySelector('.svelcharts-map-line')).not.toBeNull();
  });
});

it('shows Hoàng Sa and Trường Sa on every kind of map, large enough to be seen', async () => {
  for (const kind of ['regions', 'globe'] as const) {
    await start({ kind });
    const islands = all('.svelcharts-map-islands')[0]!;
    const d = islands.getAttribute('d')!;
    expect(d.match(/M/g)).toHaveLength(14);
    expect(Number(/a([\d.]+),/.exec(d)![1])).toBeGreaterThanOrEqual(1.7);
    unmount(app!);
    app = undefined;
  }
});
