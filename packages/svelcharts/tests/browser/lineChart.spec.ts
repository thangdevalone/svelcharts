import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import { useClock } from 'svelcharts-src/animation/ticker.js';
import LineApp from '../arch/LineApp.svelte';
import ResponsiveApp from '../arch/ResponsiveApp.svelte';
import { LineModel } from '../arch/lineModel.svelte.js';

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

const frame = () => new Promise(requestAnimationFrame);
const settle = async () => {
  for (let i = 0; i < 3; i++) {
    flushSync();
    await frame();
  }
  flushSync();
};
const start = async (changes: Partial<LineModel> = {}) => {
  const model = Object.assign(new LineModel(), changes);
  app = mount(LineApp, { target, props: model });
  await settle();
  return model;
};
/** A clock that only moves when told to. */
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
  return {
    advanceTo(time: number) {
      now = time;
      const callback = next;
      next = undefined;
      callback?.();
      flushSync();
    },
    isIdle: () => next === undefined,
  };
};

const surface = () => target.querySelector<SVGSVGElement>('.recharts-wrapper > svg')!;
const curve = (n = 0) => target.querySelectorAll('.recharts-line-curve')[n]!;
const tooltip = () => target.querySelector<HTMLElement>('.recharts-tooltip-wrapper')!;
const tooltipText = () => (tooltip().style.visibility === 'visible' ? tooltip().textContent!.trim() : '');
const move = async (x: number, y = 100, type = 'mousemove') => {
  const { left, top } = target.querySelector('.recharts-wrapper')!.getBoundingClientRect();
  surface().dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: left + x, clientY: top + y }));
  await settle();
};
const press = async (key: string) => {
  surface().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  await settle();
};
const legendNames = () => [...target.querySelectorAll('.recharts-legend-item-text')].map((entry) => entry.textContent);

describe('hydration', () => {
  it('keeps the server markup, reports nothing, and does not play the entrance', async () => {
    const props = { animate: true, middle: true };
    target.innerHTML = await commands.renderOnServer('/tests/arch/LineApp.svelte', props);
    const [d, svg] = [curve().getAttribute('d'), surface()];
    const onAnimationStart = vi.fn();
    app = hydrate(LineApp, { target, props: { ...props, onAnimationStart } });
    flushSync();
    expect(surface()).toBe(svg);
    expect(curve().hasAttribute('stroke-dasharray')).toBe(false);
    expect(d).toBeTruthy();
    await settle();
    expect(onAnimationStart).not.toHaveBeenCalled();
    await move(280);
    expect(tooltipText()).toContain('B');
  });
});

describe('tooltip', () => {
  it('follows the pointer from point to point and hides when it leaves', async () => {
    await start();
    expect(tooltipText()).toBe('');
    await move(70);
    expect(tooltipText()).toMatch(/^A.*pv : 240.*uv : 400/s);
    expect(target.querySelectorAll('.recharts-active-dot circle')).toHaveLength(2);
    expect(target.querySelectorAll('.recharts-tooltip-cursor')).toHaveLength(1);
    await move(480);
    expect(tooltipText()).toMatch(/^D/);
    await move(0, 0, 'mouseout');
    target.querySelector('.recharts-wrapper')!.dispatchEvent(new MouseEvent('mouseleave'));
    await settle();
    expect(tooltipText()).toBe('');
    expect(target.querySelectorAll('.recharts-active-dot')).toHaveLength(0);
  });

  it('stays inside the chart', async () => {
    await start();
    for (const x of [70, 200, 350, 490]) {
      await move(x, 250);
      await new Promise((resolve) => setTimeout(resolve, 450)); // the CSS transition
      const box = tooltip().getBoundingClientRect();
      const chart = target.querySelector('.recharts-wrapper')!.getBoundingClientRect();
      expect(box.width).toBeGreaterThan(20);
      expect(box.left).toBeGreaterThanOrEqual(chart.left);
      expect(box.right).toBeLessThanOrEqual(chart.right + 0.5);
    }
  });

  it('does not come back from a move that was still waiting when the pointer left', async () => {
    await start();
    const wrapper = target.querySelector('.recharts-wrapper')!;
    const { left, top } = wrapper.getBoundingClientRect();
    surface().dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: left + 200, clientY: top + 100 }));
    wrapper.dispatchEvent(new MouseEvent('mouseleave'));
    await settle();
    expect(tooltipText()).toBe('');
  });

  it('is closed by Escape until the active point changes', async () => {
    await start();
    await move(70);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();
    expect(tooltipText()).toBe('');
    await move(480);
    expect(tooltipText()).toMatch(/^D/);
  });

  it('renders a content snippet', async () => {
    await start({ customTooltip: true });
    await move(70);
    expect(target.querySelector('.custom')!.textContent).toBe('A: 400,240');
  });

  it('survives data that shrinks or disappears under the pointer', async () => {
    const model = await start();
    await move(480);
    model.data = [{ name: 'only', uv: 1, pv: 2 }];
    await settle();
    model.data = [];
    await settle();
    expect(tooltipText()).toBe('');
    expect(target.innerHTML).not.toMatch(/NaN|undefined/);
  });
});

describe('keyboard', () => {
  it('opens on focus, moves with the arrows, stops at the ends and closes on blur', async () => {
    await start();
    expect(surface().tabIndex).toBe(0);
    expect(surface().getAttribute('role')).toBe('application');
    surface().focus();
    await settle();
    expect(tooltipText()).toMatch(/^A/);
    await press('ArrowRight');
    expect(tooltipText()).toMatch(/^B/);
    for (let i = 0; i < 5; i++) await press('ArrowRight');
    expect(tooltipText()).toMatch(/^D/);
    await press('ArrowLeft');
    expect(tooltipText()).toMatch(/^C/);
    await press('Enter');
    expect(tooltipText()).toBe('');
    await press('Enter');
    expect(tooltipText()).toMatch(/^C/);
    surface().blur();
    await settle();
    expect(tooltipText()).toBe('');
  });
});

describe('events', () => {
  it('tells click handlers which point is active', async () => {
    const onclick = vi.fn();
    await start({ onclick });
    await move(280);
    await move(280, 100, 'click');
    expect(onclick).toHaveBeenCalledOnce();
    expect(onclick.mock.calls[0]![0]).toMatchObject({ activeLabel: 'B', activeIndex: '1', isTooltipActive: true });
  });

  it('reports the point under a tap, which moves and clicks within one frame', async () => {
    const onclick = vi.fn();
    await start({ onclick });
    await move(70);
    const { left, top } = target.querySelector('.recharts-wrapper')!.getBoundingClientRect();
    for (const type of ['mousemove', 'click']) {
      surface().dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: left + 480, clientY: top + 100 }));
    }
    expect(onclick.mock.calls[0]![0]).toMatchObject({ activeLabel: 'D', isTooltipActive: true });
    await settle();
    expect(tooltipText()).toMatch(/^D/);
  });
});

describe('updates', () => {
  it('keeps the order when a line appears in the middle', async () => {
    const model = await start();
    model.middle = true;
    await settle();
    await move(70);
    expect(target.querySelectorAll('.recharts-line')).toHaveLength(3);
    const strokes = [...target.querySelectorAll('.recharts-line-curve')].map((path) => path.getAttribute('stroke'));
    expect(strokes).toEqual(['red', '#3182bd', 'blue']);
    expect(legendNames()).toEqual(['amt', 'pv', 'uv']); // sorted by name, as in Recharts
    model.middle = false;
    await settle();
    expect(target.querySelectorAll('.recharts-line')).toHaveLength(2);
  });

  it('follows its container', async () => {
    target.style.cssText = 'width:400px;height:200px';
    app = mount(ResponsiveApp, { target });
    await settle();
    expect(surface().getAttribute('width')).toBe('400');
    target.style.width = '250px';
    await settle();
    expect([surface().getAttribute('width'), surface().getAttribute('height')]).toEqual(['250', '200']);
    target.style.display = 'none';
    await settle();
    target.style.display = 'block';
    await settle();
    expect(surface().getAttribute('width')).toBe('250');
  });

  it('settles on a width for an automatic axis', async () => {
    const model = await start({ yWidth: 'auto' });
    const left = () => target.querySelector('.recharts-yAxis .recharts-cartesian-axis-line')!.getAttribute('x1');
    const before = Number(left());
    model.data = [
      { name: 'A', uv: 1e9, pv: 1 },
      { name: 'B', uv: 2, pv: 1 },
    ];
    await settle();
    expect(Number(left())).toBeGreaterThan(before + 20);
  });
});

describe('animation', () => {
  const data = (value: number) => [
    { name: 'A', uv: value, pv: 1000 },
    { name: 'B', uv: value, pv: 0 },
  ];
  const y = () => Number(/^M[\d.]+,([\d.]+)/.exec(curve().getAttribute('d')!)![1]);

  it('draws the line in, then lets go of the dashes', async () => {
    const clock = fakeClock();
    const [onAnimationStart, onAnimationEnd] = [vi.fn(), vi.fn()];
    await start({ animate: true, onAnimationStart, onAnimationEnd });
    expect(onAnimationStart).toHaveBeenCalledOnce();
    expect(curve().getAttribute('stroke-dasharray')).toBe('0 1');
    clock.advanceTo(750);
    const drawn = Number.parseFloat(curve().getAttribute('stroke-dasharray')!);
    expect(drawn).toBeGreaterThan(0.5);
    expect(drawn).toBeLessThan(1);
    expect(onAnimationEnd).not.toHaveBeenCalled();
    clock.advanceTo(1500);
    expect(curve().hasAttribute('stroke-dasharray')).toBe(false);
    expect(curve().hasAttribute('pathLength')).toBe(false);
    expect(onAnimationEnd).toHaveBeenCalledOnce();
    expect(clock.isIdle()).toBe(true);
  });

  it('moves to new data, and from where it is when it is interrupted', async () => {
    const clock = fakeClock();
    const onAnimationEnd = vi.fn();
    const model = await start({ animate: true, data: data(0), onAnimationEnd });
    clock.advanceTo(1500);
    const bottom = y();
    model.data = data(1000);
    flushSync();
    expect(y()).toBeCloseTo(bottom, 3); // the first frame shows no jump
    clock.advanceTo(2250);
    const middle = y();
    expect(middle).toBeLessThan(bottom);
    model.data = data(0);
    flushSync();
    expect(y()).toBeCloseTo(middle, 3);
    clock.advanceTo(3750);
    expect(y()).toBeCloseTo(bottom, 3);
    expect(onAnimationEnd).toHaveBeenCalledTimes(2); // not for the one that was interrupted
  });

  it('starts nothing when only the colour or the identity of the data changes', async () => {
    const clock = fakeClock();
    const onAnimationStart = vi.fn();
    const model = await start({ animate: true, data: data(5), onAnimationStart });
    clock.advanceTo(1500);
    model.stroke = 'green';
    model.data = data(5);
    await settle();
    expect(curve().getAttribute('stroke')).toBe('green');
    expect(onAnimationStart).toHaveBeenCalledOnce();
  });

  it('follows a resize at once, without starting over', async () => {
    const clock = fakeClock();
    const onAnimationStart = vi.fn();
    const model = await start({ animate: true, onAnimationStart });
    clock.advanceTo(1500);
    model.width = 300;
    flushSync();
    expect(Number(/L([\d.]+),[\d.]+$/.exec(curve().getAttribute('d')!)![1])).toBeLessThan(300);
    expect(clock.isIdle()).toBe(true);
    expect(onAnimationStart).toHaveBeenCalledOnce();
  });

  it('shows the final state at once when animation is switched off half way', async () => {
    const clock = fakeClock();
    const model = await start({ animate: true, data: data(0) });
    clock.advanceTo(1500);
    const bottom = y();
    model.data = data(1000);
    flushSync();
    clock.advanceTo(2000);
    model.animate = false;
    flushSync();
    expect(y()).toBeLessThan(bottom - 100);
    expect(clock.isIdle()).toBe(true);
  });

  it('leaves no frame behind when the chart goes away half way', async () => {
    const clock = fakeClock();
    await start({ animate: true });
    clock.advanceTo(100);
    unmount(app!);
    app = undefined;
    flushSync();
    expect(clock.isIdle()).toBe(true);
  });
});

describe('cleanup', () => {
  it('removes every listener and observer', async () => {
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
    const unobserve = vi.spyOn(ResizeObserver.prototype, 'unobserve');
    await start();
    unmount(app!);
    app = undefined;
    flushSync();
    const keydowns = (spy: typeof added | typeof removed) =>
      spy.mock.calls.filter(([type]) => type === 'keydown').length;
    expect(keydowns(removed)).toBe(keydowns(added));
    expect(unobserve.mock.calls.length).toBe(observe.mock.calls.length);
    vi.restoreAllMocks();
  });
});
