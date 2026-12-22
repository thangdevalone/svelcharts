import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import { useClock } from 'svelcharts-src/animation/ticker.js';
import SeriesApp from '../arch/SeriesApp.svelte';
import { SeriesModel } from '../arch/seriesModel.svelte.js';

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

const settle = async () => {
  for (let i = 0; i < 3; i++) {
    flushSync();
    await new Promise(requestAnimationFrame);
  }
  flushSync();
};
const start = async (changes: Partial<SeriesModel> = {}) => {
  const model = Object.assign(new SeriesModel(), changes);
  app = mount(SeriesApp, { target, props: model });
  await settle();
  return model;
};
const fakeClock = () => {
  let now = 0;
  let next: (() => void) | undefined;
  restoreClock = useClock({
    now: () => now,
    requestFrame: (callback) => {
      next = callback;
      return 1;
    },
    cancelFrame: () => (next = undefined),
  });
  return (time: number) => {
    now = time;
    const callback = next;
    next = undefined;
    callback?.();
    flushSync();
  };
};
const all = <E extends SVGGraphicsElement = SVGGraphicsElement>(selector: string) => [
  ...target.querySelectorAll<E>(selector),
];
const heights = (color: string) =>
  all(`.recharts-rectangle[fill="${color}"]`).map((bar) => Math.round(bar.getBBox().height));
const tooltip = () => {
  const box = target.querySelector<HTMLElement>('.recharts-tooltip-wrapper')!;
  return box.style.visibility === 'visible' ? box.textContent!.trim() : '';
};
const send = async (element: Element, type: string) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const options = { clientX: left + width / 2, clientY: top + height / 2, bubbles: !/enter|leave/.test(type) };
  element.dispatchEvent(new MouseEvent(type, options));
  await settle();
};

describe('hydration', () => {
  it.each(['bar', 'stack', 'area', 'range', 'scatter', 'composed', 'references'] as const)(
    '%s takes over the markup of the server without a change or a warning',
    async (kind) => {
      const props = { kind, animate: true };
      target.innerHTML = await commands.renderOnServer('/tests/arch/SeriesApp.svelte', props);
      const shapes = all('.recharts-surface > g path').map((path) => path.getAttribute('d'));
      const first = target.querySelector('.recharts-surface');
      app = hydrate(SeriesApp, { target, props });
      flushSync();
      expect(target.querySelector('.recharts-surface')).toBe(first);
      expect(all('.recharts-surface > g path').map((path) => path.getAttribute('d'))).toEqual(shapes);
    },
  );
});

describe('Bar', () => {
  it('grows from the base line, and moves to new values', async () => {
    const advanceTo = fakeClock();
    const model = await start({ animate: true });
    expect(heights('red')).toEqual([]);
    advanceTo(200);
    const half = heights('red');
    advanceTo(400);
    const full = heights('red');
    expect(half[0]).toBeGreaterThan(10);
    expect(half[0]).toBeLessThan(full[0]!);

    model.data = [
      { name: 'A', uv: 0, pv: 1000 },
      { name: 'B', uv: 1000, pv: 0 },
    ];
    flushSync();
    advanceTo(600);
    expect(heights('red').some((height) => height > full[0]!)).toBe(true);
    advanceTo(1000);
    expect(heights('red')).toHaveLength(1);
  });

  it('shows labels only while nothing moves', async () => {
    const advanceTo = fakeClock();
    await start({ animate: true });
    expect(all('.recharts-label-list')).toHaveLength(0);
    advanceTo(1000);
    expect(all('.recharts-label-list text')).toHaveLength(4);
  });

  it('shows all bars of a category in the tooltip, or a single one', async () => {
    const model = await start();
    await send(target.querySelector('.recharts-surface')!, 'mousemove');
    expect(tooltip()).toMatch(/pv.*uv/);

    model.shared = false;
    await settle();
    const [, blue] = all('.recharts-bar').map((bar) => bar.querySelectorAll('.recharts-bar-rectangle')[2]!);
    await send(blue!, 'mouseenter');
    expect(tooltip()).toBe('pv : 980');
    expect(all('.recharts-tooltip-cursor')).toHaveLength(0);
    await send(blue!, 'mouseleave');
    expect(tooltip()).toBe('');
  });

  it('highlights the active bar without drawing it twice', async () => {
    await start({ activeBar: { fill: 'gold' } });
    await send(target.querySelector('.recharts-surface')!, 'mousemove');
    expect(all('.recharts-active-bar')).toHaveLength(1);
    expect(heights('red')).toHaveLength(3);
    expect(heights('gold')).toHaveLength(1);
  });

  it('draws a shape snippet and tells it which bar is active', async () => {
    await start({ shape: true, activeBar: true });
    expect(all('.custom')).toHaveLength(4);
    await send(target.querySelector('.recharts-surface')!, 'mousemove');
    expect(all('.custom[data-active="true"]')).toHaveLength(1);
    expect(all('.custom')).toHaveLength(4);
  });

  it('gives handlers the bar, its index and the event', async () => {
    const [onclick, onmouseenter] = [vi.fn(), vi.fn()];
    await start({ onclick, onmouseenter });
    const bar = target.querySelectorAll('.recharts-bar-rectangle')[1]!;
    await send(bar, 'mouseenter');
    await send(bar, 'click');
    for (const handler of [onclick, onmouseenter]) {
      expect(handler).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ value: 300, payload: expect.objectContaining({ name: 'B' }) }),
        1,
        expect.any(MouseEvent),
      );
    }
  });

  it('gives its space to the others when hidden', async () => {
    const model = await start();
    const width = () => all('.recharts-rectangle[fill="blue"]')[0]!.getBBox().width;
    const before = width();
    model.hide = true;
    await settle();
    expect(heights('red')).toEqual([]);
    expect(width()).toBeGreaterThan(before * 1.5);
  });
});

describe('Area', () => {
  it('opens from left to right', async () => {
    const advanceTo = fakeClock();
    await start({ kind: 'area', animate: true });
    const windows = () => all<SVGRectElement>('clipPath[id$="reveal"] rect').map((rect) => rect.width.baseVal.value);
    expect(windows()).toEqual([0, 0]);
    advanceTo(700);
    expect(windows()[0]).toBeGreaterThan(50);
    advanceTo(1600);
    expect(windows()).toEqual([]);
  });

  it('moves its base line together with its points', async () => {
    const advanceTo = fakeClock();
    const model = await start({ kind: 'area', animate: true });
    advanceTo(2000);
    const lower = () => all('.recharts-area-area')[0]!.getBBox();
    const upper = () => all('.recharts-area-area')[1]!.getBBox();
    const before = [lower().y, upper().y];
    model.data = ['A', 'B', 'C', 'D'].map((name) => ({ name, uv: 1000, pv: 200 }));
    flushSync();
    expect(lower().y).toBeCloseTo(before[0]!, 0); // starts where it was
    advanceTo(2750);
    // The areas stay attached: the top of the lower one is the bottom of the upper one.
    expect(upper().y + upper().height).toBeGreaterThanOrEqual(lower().y - 1);
    advanceTo(4000);
    expect(upper().y + upper().height).toBeCloseTo(lower().y, 0);
  });

  it('has an active dot at both ends of a range', async () => {
    await start({ kind: 'range' });
    await send(target.querySelector('.recharts-surface')!, 'mousemove');
    expect(all('.recharts-active-dot')).toHaveLength(2);
    expect(tooltip()).toMatch(/range : \d+ ~ \d+/);
  });
});

describe('Scatter', () => {
  it('shows the tooltip and another shape for the point under the pointer', async () => {
    await start({ kind: 'scatter' });
    await send(all('.recharts-scatter-symbol')[2]!, 'mouseenter');
    expect(tooltip()).toBe('error : 10pv : 980uv : 200');
    expect(all('.recharts-active-shape')).toHaveLength(1);
    expect(all('.recharts-symbols[fill="red"]')).toHaveLength(3);
    expect(all('.recharts-tooltip-cursor')).toHaveLength(1);
  });

  it('can be explored with the arrow keys', async () => {
    await start({ kind: 'scatter' });
    const surface = target.querySelector<SVGSVGElement>('.recharts-surface')!;
    surface.focus();
    await settle();
    expect(tooltip()).toMatch(/uv : 400/);
    for (let i = 0; i < 6; i++) {
      surface.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await settle();
    }
    expect(tooltip()).toMatch(/uv : 278/); // the last one
  });
});

it('a composed chart lists every series in the tooltip', async () => {
  await start({ kind: 'composed' });
  await send(target.querySelector('.recharts-surface')!, 'mousemove');
  expect(target.querySelectorAll('.recharts-tooltip-item').length).toBeGreaterThanOrEqual(4);
});

it('an axis shrinks again when the reference line that extended it is gone', async () => {
  const model = await start({ kind: 'references' });
  const labels = () => all('.recharts-yAxis-tick-labels text').map((text) => text.textContent!.trim());
  expect(labels()).toContain('1000');
  model.hide = true;
  await settle();
  expect(labels()).not.toContain('1000');
  expect(all('.recharts-label').map((label) => label.textContent!.trim())).toEqual(['Sale', 'Dot']);
});
