import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import PolarApp from '../arch/PolarApp.svelte';
import { PolarModel } from '../arch/polarModel.svelte.js';
import { fakeClock, readTooltip, send, settle } from './chartTools.js';

let target: HTMLElement;
let app: Record<string, unknown> | undefined;
let restoreClock: (() => void) | undefined;

beforeEach(() => {
  target = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  if (app) unmount(app);
  app = undefined;
  target.remove();
  restoreClock?.();
  restoreClock = undefined;
});

const start = async (changes: Partial<PolarModel> = {}) => {
  const model = Object.assign(new PolarModel(), changes);
  app = mount(PolarApp, { target, props: model });
  await settle();
  return model;
};
const clock = () => {
  const { advanceTo, restore } = fakeClock();
  restoreClock = restore;
  return advanceTo;
};
const all = <E extends SVGGraphicsElement = SVGGraphicsElement>(selector: string) => [
  ...target.querySelectorAll<E>(selector),
];
const surface = () => target.querySelector<SVGSVGElement>('.recharts-surface')!;
const tooltip = () => readTooltip(target);
const press = async (key: string) => {
  surface().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await settle();
};

describe('hydration', () => {
  it.each(['pie', 'pies', 'radar', 'range', 'radialBar', 'centricBar'] as const)(
    '%s takes over the markup of the server without a change or a warning',
    async (kind) => {
      const props = { kind, animate: true };
      target.innerHTML = await commands.renderOnServer('/tests/arch/PolarApp.svelte', props);
      const read = () => all('.recharts-surface > g path').map((path) => path.getAttribute('d'));
      const shapes = read();
      const first = surface();
      app = hydrate(PolarApp, { target, props });
      flushSync();
      expect(surface()).toBe(first);
      expect(read()).toEqual(shapes);
      expect(shapes.length).toBeGreaterThan(2);
    },
  );
});

describe('Pie', () => {
  const red = () => all<SVGPathElement>('.recharts-pie-sector path[fill="red"]');

  it('opens like a fan, waits for its delay, and then shows labels', async () => {
    const advanceTo = clock();
    const onAnimationEnd = vi.fn();
    await start({ animate: true, onAnimationEnd });
    advanceTo(300);
    expect(red()).toHaveLength(0);
    advanceTo(1000);
    const half = red().map((path) => path.getTotalLength());
    expect(all('.recharts-pie-label-text')).toHaveLength(0);
    advanceTo(1900);
    const full = red().map((path) => path.getTotalLength());
    expect(half[0]).toBeLessThan(full[0]!);
    expect(all('.recharts-pie-label-text').map((text) => text.textContent)).toEqual(['100', '200', '100']);
    expect(onAnimationEnd).toHaveBeenCalledOnce();
  });

  it('moves to new values, and keeps going when it is interrupted', async () => {
    const advanceTo = clock();
    const model = await start({ animate: true });
    advanceTo(3000);
    const before = red()[0]!.getTotalLength();
    model.data = [
      { name: 'A', value: 500 },
      { name: 'B', value: 100 },
    ];
    flushSync();
    advanceTo(4100);
    const during = red()[0]!.getTotalLength();
    expect(during).toBeGreaterThan(before);
    model.animate = false;
    await settle();
    expect(red()).toHaveLength(2);
    expect(red()[0]!.getTotalLength()).toBeGreaterThan(during);
  });

  it('shows the tooltip of the sector under the pointer', async () => {
    await start({ active: { fill: 'gold' } });
    const sector = all('.recharts-pie-sector')[1]!;
    await send(sector, 'mouseenter');
    expect(tooltip()).toBe('B : 200');
    expect(all('path[fill="gold"]')).toHaveLength(1);
    expect(all('.recharts-tooltip-cursor')).toHaveLength(0);
    await send(sector, 'mouseleave');
    expect(tooltip()).toBe('');
    expect(all('path[fill="gold"]')).toHaveLength(0);
  });

  it('does not calculate sectors again while the pointer moves', async () => {
    await start({ active: true });
    const read = vi.fn(() => 100);
    const data = [{ name: 'A' }, { name: 'B' }].map((entry) => Object.defineProperty(entry, 'value', { get: read }));
    unmount(app!);
    await start({ active: true, data: data as never });
    const [first, second] = all('.recharts-pie-sector');
    await send(first!, 'mouseenter');
    read.mockClear();
    await send(surface(), 'mousemove');
    await send(second!, 'mousemove');
    expect(read).not.toHaveBeenCalled();
  });

  it('tells two pies apart that share a dataKey', async () => {
    await start({ kind: 'pies', active: { fill: 'gold' } });
    await send(all('.recharts-pie')[1]!.querySelectorAll('.recharts-pie-sector')[2]!, 'mouseenter');
    expect(all('path[fill="gold"]')).toHaveLength(1);
    expect(all('.recharts-pie')[0]!.querySelectorAll('path[fill="red"]')).toHaveLength(3);
    expect(tooltip()).toBe('C : 100');
  });

  it('gives handlers the sector, its index and the event', async () => {
    const [onclick, onmouseenter] = [vi.fn(), vi.fn()];
    await start({ onclick, onmouseenter });
    const sector = all('.recharts-pie-sector')[1]!;
    await send(sector, 'mouseenter');
    await send(sector, 'click');
    for (const handler of [onclick, onmouseenter]) {
      expect(handler).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ value: 200, percent: 0.5, payload: expect.objectContaining({ name: 'B' }) }),
        1,
        expect.any(MouseEvent),
      );
    }
  });

  it('draws a shape snippet and tells it which sector is active', async () => {
    await start({ shape: true, active: true });
    expect(all('.custom')).toHaveLength(3);
    await send(all('.recharts-pie-sector')[2]!, 'mouseenter');
    expect(all('.custom[data-active="true"]').map((shape) => shape.dataset.index)).toEqual(['2']);
  });

  it('can be explored with the arrow keys', async () => {
    await start();
    surface().focus();
    await settle();
    expect(tooltip()).toBe('A : 100');
    await press('ArrowRight');
    expect(tooltip()).toBe('B : 200');
    await press('ArrowRight');
    await press('ArrowRight');
    expect(tooltip()).toBe('C : 100');
    await press('ArrowLeft');
    expect(tooltip()).toBe('B : 200');
  });

  it('survives data that shrinks while the last sector is active', async () => {
    const model = await start({ active: true });
    await send(all('.recharts-pie-sector')[2]!, 'mouseenter');
    model.data = [{ name: 'Z', value: 1 }];
    await settle();
    expect(all('.recharts-pie-sector')).toHaveLength(1);
    expect(tooltip()).toBe('Z : 1'); // it covers the whole circle, so it is the one under the pointer
  });

  it('adds and removes a label inside of it', async () => {
    const model = await start();
    const labels = () => all('.recharts-label').map((label) => label.textContent!.trim());
    expect(labels()).toEqual(['Total']);
    model.extra = true;
    await settle();
    expect(labels()).toEqual(['Total', 'Extra']);
    model.extra = false;
    await settle();
    expect(labels()).toEqual(['Total']);
  });
});

describe('Radar', () => {
  it('grows out of the center', async () => {
    const advanceTo = clock();
    await start({ kind: 'radar', animate: true });
    const width = () => all('.recharts-radar-polygon path')[0]!.getBBox().width;
    expect(width()).toBeLessThan(1);
    advanceTo(500);
    const half = width();
    expect(all('.recharts-label-list')).toHaveLength(0);
    advanceTo(1500);
    expect(width()).toBeGreaterThan(half);
    expect(half).toBeGreaterThan(1);
    expect(all('.recharts-label-list text')).toHaveLength(3);
  });

  it('moves both edges of a range', async () => {
    const advanceTo = clock();
    await start({ kind: 'range', animate: true });
    const sizes = () => all('.recharts-radar-polygon path[fill="none"]').map((path) => path.getBBox().height);
    advanceTo(500);
    const half = sizes();
    advanceTo(1500);
    const full = sizes();
    expect(full).toHaveLength(2);
    for (const i of [0, 1]) expect(half[i]).toBeLessThan(full[i]!);
  });

  it('shows the category under the pointer, a line and a dot', async () => {
    await start({ kind: 'radar' });
    await send(surface(), 'mousemove', { x: 200, y: 100 });
    expect(tooltip()).toBe('A value : 100');
    expect(all('.recharts-tooltip-cursor')).toHaveLength(1);
    expect(all('.recharts-active-dot')).toHaveLength(1);
    await send(surface(), 'mousemove', { x: 270, y: 180 });
    expect(tooltip()).toBe('B value : 200');
    await send(surface(), 'mousemove', { x: 2, y: 2 }); // outside of the circle
    expect(tooltip()).toBe('');
  });

  it('can be explored with the arrow keys', async () => {
    await start({ kind: 'radar' });
    surface().focus();
    await settle();
    expect(tooltip()).toBe('A value : 100');
    await press('ArrowRight');
    expect(tooltip()).toBe('B value : 200');
  });

  it('gives handlers on the axis the tick', async () => {
    const onclick = vi.fn();
    await start({ kind: 'radar', onclick });
    await send(all('.recharts-polar-angle-axis-tick')[1]!, 'click');
    expect(onclick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ value: 'B' }), 1, expect.any(MouseEvent));
  });

  it('paints a radar where it is declared, also when it comes later', async () => {
    const model = await start({ kind: 'radar' });
    model.extra = true;
    await settle();
    const fills = () => all('.recharts-radar-polygon path').map((path) => path.getAttribute('fill'));
    expect(fills()).toEqual(['blue', 'red']);
    model.hide = true;
    await settle();
    expect(fills()).toEqual(['blue']);
  });
});

describe('RadialBar', () => {
  const bars = () => all('.recharts-radial-bar-sector');

  it('grows along its ring', async () => {
    const advanceTo = clock();
    await start({ kind: 'radialBar', animate: true });
    advanceTo(500);
    const half = bars()[0]!.getBBox();
    advanceTo(1500);
    const full = bars()[0]!.getBBox();
    expect(half.width + half.height).toBeLessThan(full.width + full.height);
    expect(bars()).toHaveLength(3);
    expect(all('.recharts-radial-bar-background-sector')).toHaveLength(3);
  });

  it('shows all bars of a ring in the tooltip, with a round cursor', async () => {
    await start({ kind: 'radialBar', extra: true, active: { fill: 'gold' } });
    await send(surface(), 'mousemove', { x: 200, y: 150 - 110 });
    expect(tooltip()).toMatch(/other : 20.*value : 100/);
    expect(all('.recharts-tooltip-cursor.recharts-sector')).toHaveLength(1);
    expect(all('path[fill="gold"]')).toHaveLength(1);
    expect(bars()).toHaveLength(6);
  });

  it('shows a single bar with shared={false}', async () => {
    const onclick = vi.fn();
    await start({ kind: 'radialBar', extra: true, shared: false, onclick });
    const group = all('.recharts-radial-bar')[0]!.querySelectorAll('.recharts-radial-bar-sector')[1]!.parentElement!;
    await send(group, 'mouseenter');
    expect(tooltip()).toBe('value : 200');
    await send(group, 'click');
    expect(onclick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ value: 200 }), 1, expect.any(MouseEvent));
  });

  it('gives its space to the others when hidden', async () => {
    const model = await start({ kind: 'radialBar', extra: true });
    const thickness = () => {
      const [, , ring] = all('.recharts-radial-bar').at(-1)!.querySelectorAll<SVGGraphicsElement>('path');
      return ring!.getBBox().width;
    };
    const before = thickness();
    model.hide = true;
    await settle();
    expect(all('.recharts-radial-bar')).toHaveLength(1);
    expect(thickness()).not.toBeCloseTo(before, 0);
  });

  it('works with the categories around the center', async () => {
    await start({ kind: 'centricBar' });
    await send(surface(), 'mousemove', { x: 200, y: 200 });
    expect(tooltip()).toMatch(/value : \d+/);
    expect(bars()).toHaveLength(3);
  });
});
