import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import InteractionApp from '../arch/InteractionApp.svelte';
import { InteractionModel, rows } from '../arch/interactionModel.svelte.js';
import { touchMove } from './touch.js';

let target: HTMLElement;
let app: Record<string, unknown> | undefined;

beforeEach(() => {
  target = document.body.appendChild(document.createElement('div'));
  // Events made by a script have no pointer that could be captured.
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {});
});
afterEach(() => {
  if (app) unmount(app);
  app = undefined;
  target.remove();
  vi.restoreAllMocks();
});

const settle = async () => {
  for (let i = 0; i < 3; i++) {
    flushSync();
    await new Promise(requestAnimationFrame);
  }
  flushSync();
};
const start = async (changes: Partial<InteractionModel> = {}) => {
  const model = Object.assign(new InteractionModel(), changes);
  app = mount(InteractionApp, { target, props: model });
  await settle();
  return model;
};
const labels = (chart = '.first') =>
  [...target.querySelectorAll(`${chart} .recharts-xAxis-tick-labels text`)].map((text) => text.textContent!.trim());
const tooltip = (chart = '.first') => {
  const box = target.querySelector<HTMLElement>(`${chart} .recharts-tooltip-wrapper`)!;
  return box.style.visibility === 'visible' ? box.textContent!.trim() : '';
};
const probe = () => JSON.parse(target.querySelector('.probe')!.textContent!);
const move = async (chart: string, x: number, y = 100) => {
  const element = target.querySelector(`${chart} svg`)!;
  const { left, top } = element.getBoundingClientRect();
  element.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: left + x, clientY: top + y }));
  await settle();
};
const leave = async (chart: string) => {
  target.querySelector(chart)!.dispatchEvent(new MouseEvent('mouseleave'));
  await settle();
};

describe('Brush', () => {
  const handles = () => [...target.querySelectorAll<SVGGElement>('.recharts-brush-traveller')];
  const slide = () => target.querySelector<SVGRectElement>('.recharts-brush-slide')!;
  /** The brush of this chart is 430 wide, so with handles of 5, ten steps take 42.5 pixels each. */
  const step = 42.5;
  const drag = async (element: Element, steps: number, isReleased = true) => {
    const send = (type: string, clientX: number) =>
      element.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, clientY: 0, button: 0 }));
    send('pointerdown', 100);
    flushSync();
    send('pointermove', 100 + (steps * step) / 2);
    flushSync();
    send('pointermove', 100 + steps * step);
    if (isReleased) send('lostpointercapture', 100 + steps * step);
    await settle();
  };

  it('chooses a part of the data by dragging a handle', async () => {
    const [onChange, onDragEnd] = [vi.fn(), vi.fn()];
    await start({ onChange, onDragEnd });
    await drag(handles()[0]!, 3.4);
    expect(labels()).toEqual(['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K']);
    expect(onChange).toHaveBeenLastCalledWith({ startIndex: 3, endIndex: 10 });
    expect(onDragEnd).toHaveBeenCalledExactlyOnceWith({ startIndex: 3, endIndex: 10 });
    await drag(handles()[1]!, -20);
    expect(labels()).toEqual(['A', 'B', 'C', 'D']); // past the other handle, up to the beginning
  });

  it('takes the nearest handle for a finger that lands beside it, but not for a mouse', async () => {
    const onDragEnd = vi.fn();
    await start({ startIndex: 2, endIndex: 8, onDragEnd });
    const { right, top } = handles()[0]!.getBoundingClientRect();
    const press = async (pointerType: string) => {
      const options = { bubbles: true, button: 0, pointerType, clientY: top + 5 };
      const send = (type: string, clientX: number) =>
        slide().dispatchEvent(new PointerEvent(type, { ...options, clientX }));
      send('pointerdown', right + 12);
      flushSync();
      send('pointermove', right + 12 + step * 1.01);
      send('lostpointercapture', right);
      await settle();
    };
    await press('mouse'); // moves the whole part
    expect(onDragEnd).toHaveBeenLastCalledWith({ startIndex: 3, endIndex: 9 });
    unmount(app!);
    await start({ startIndex: 2, endIndex: 8, onDragEnd });
    await press('touch');
    expect(onDragEnd).toHaveBeenLastCalledWith({ startIndex: 3, endIndex: 8 });
  });

  it('moves the chosen part, and stops at the ends', async () => {
    await start({ startIndex: 2, endIndex: 5 });
    await drag(slide(), 2.01);
    expect(labels()).toEqual(['E', 'F', 'G', 'H']);
    await drag(slide(), 50);
    expect(labels()).toEqual(['H', 'I', 'J', 'K']);
  });

  it('follows the pointer while dragging, and shows the ends as text', async () => {
    await start();
    expect(target.querySelector('.recharts-brush-texts')).toBeNull();
    await drag(handles()[0]!, 2.5, false);
    expect(Number(handles()[0]!.querySelector('rect')!.getAttribute('x'))).toBeCloseTo(65 + 2.5 * step);
    expect(target.querySelector('.recharts-brush-texts')!.textContent!.trim()).toMatch(/^C\s*K$/);
  });

  it('moves in steps', async () => {
    await start({ gap: 4 });
    await drag(handles()[0]!, 5.9);
    expect(labels()[0]).toBe('E');
  });

  it('is used with the arrow keys, which then leave the tooltip alone', async () => {
    await start({ startIndex: 2, endIndex: 4 });
    const [first, last] = handles();
    first!.focus();
    const press = async (element: Element, key: string) => {
      element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await settle();
    };
    await press(first!, 'ArrowRight');
    expect(labels()).toEqual(['D', 'E']);
    await press(first!, 'ArrowRight'); // the handles do not pass each other
    expect(labels()).toEqual(['D', 'E']);
    await press(last!, 'ArrowRight');
    expect(labels()).toEqual(['D', 'E', 'F']);
    expect(tooltip()).toBe('');
    expect(last!.getAttribute('aria-valuetext')).toBe('F');
    expect(last!.getAttribute('aria-valuenow')).toBe('5');
  });

  it('follows its props, and keeps the end in view when the data grows', async () => {
    const model = await start({ startIndex: 1, endIndex: 3 });
    model.endIndex = 5;
    await settle();
    expect(labels()).toEqual(['B', 'C', 'D', 'E', 'F']);

    model.startIndex = model.endIndex = undefined;
    await drag(handles()[0]!, 7.01);
    model.data = rows(13);
    await settle();
    expect(labels().at(-1)).toBe('M');
    model.data = rows(2);
    await settle();
    expect(labels()).toEqual(['B']);
  });

  it('draws all of the data in the small chart', async () => {
    await start({ startIndex: 2, endIndex: 5 });
    const small = target.querySelector('.recharts-brush .recharts-line-curve')!;
    expect(small.getAttribute('d')!.split('L')).toHaveLength(11);
    expect(target.querySelectorAll('.recharts-wrapper')).toHaveLength(1);
  });

  it('takes over the markup of the server', async () => {
    const props = { data: rows(11), startIndex: 2, endIndex: 5 };
    target.innerHTML = await commands.renderOnServer('/tests/arch/InteractionApp.svelte', props);
    const [svg, paths] = [target.querySelector('svg'), [...target.querySelectorAll('path')]];
    const shapes = paths.map((path) => path.getAttribute('d'));
    app = hydrate(InteractionApp, { target, props });
    flushSync();
    expect(target.querySelector('svg')).toBe(svg);
    expect([...target.querySelectorAll('path')].map((path) => path.getAttribute('d'))).toEqual(shapes);
  });
});

describe('charts with the same syncId', () => {
  it('show the tooltip at the same point, and hide it together', async () => {
    await start({ syncId: 'a', second: rows(11) });
    await move('.first', 65 + 3 * 43);
    expect(tooltip()).toMatch(/^D/);
    expect(tooltip('.second')).toMatch(/^D/);
    await leave('.first');
    expect(tooltip('.second')).toBe('');
    // The other way round, right after.
    await move('.second', 150);
    expect(tooltip()).toBe(tooltip('.second'));
    expect(tooltip()).not.toBe('');
  });

  it('find the point by its value, or by a function', async () => {
    const model = await start({ syncId: 'a', syncMethod: 'value', second: rows(11, 2) });
    await move('.first', 65 + 3 * 43);
    expect(tooltip('.second')).toMatch(/^D/);
    await move('.first', 66); // the other chart has no A
    expect(tooltip('.second')).toBe('');
    model.syncMethod = (ticks) => ticks.length - 1;
    await settle();
    await move('.first', 65 + 2 * 43);
    expect(tooltip('.second')).toMatch(/^M/);
  });

  it('move their brushes together', async () => {
    const model = await start({ syncId: 'a', second: rows(11) });
    model.startIndex = 4;
    model.endIndex = 6;
    await settle();
    expect(labels('.second')).toEqual(['E', 'F', 'G']);
  });

  it('leave charts with another id alone, and let go when a chart is removed', async () => {
    const model = await start({ second: rows(11) });
    await move('.first', 200);
    expect(tooltip('.second')).toBe('');
    model.syncId = 'a';
    await settle();
    await move('.second', 150);
    expect(tooltip('.second')).not.toBe('');
    await leave('.first');
    expect(tooltip()).not.toBe('');
    model.second = undefined;
    await settle();
    expect(tooltip()).toBe('');
  });
});

describe('touch', () => {
  const touch = async (element: Element, clientX: number, clientY: number) => {
    touchMove(element, clientX, clientY);
    await settle();
  };

  it('the tooltip follows a finger', async () => {
    const ontouchmove = vi.fn();
    await start({ ontouchmove });
    const { left, top } = target.querySelector('.first')!.getBoundingClientRect();
    await touch(target.querySelector('.first svg')!, left + 65 + 3 * 43, top + 100);
    expect(tooltip()).toMatch(/^D/);
    await touch(target.querySelector('.first svg')!, left + 65 + 4 * 43, top + 100);
    expect(tooltip()).toMatch(/^E/);
    expect(ontouchmove).toHaveBeenCalledTimes(2);
    expect(ontouchmove.mock.lastCall![0]).toMatchObject({ activeLabel: 'E' });
  });

  it('keeps sideways gestures for the tooltip, unless the chart has to be scrolled that way', async () => {
    const wrapper = () => target.querySelector<HTMLElement>('.first')!;
    const later = () => new Promise((resolve) => setTimeout(resolve, 80));
    expect((await start(), wrapper().style.touchAction)).toBe('');
    await later();
    expect(wrapper().style.touchAction).toContain('pan-y');
    unmount(app!);
    target.style.cssText = 'width:200px;overflow-x:auto';
    await start();
    await later();
    expect(wrapper().style.touchAction).toBe('');
  });

  it('finds the single bar under a finger', async () => {
    await start({ second: rows(4), shared: false });
    const bars = target.querySelectorAll('.second .recharts-bar-rectangle');
    const { left, top, width, height } = bars[2]!.getBoundingClientRect();
    await touch(bars[0]!, left + width / 2, top + height / 2);
    expect(tooltip('.second')).toBe('uv : 300');
  });
});

it('hooks tell a component inside the chart about it, and follow the pointer', async () => {
  const model = await start({ data: rows(4) });
  const before = probe();
  expect(before).toMatchObject({
    width: 500,
    xDomain: ['A', 'B', 'C', 'D'],
    yDomain: [0, 400],
    isActive: false,
    points: [],
    toX: 'B',
    toY: 300,
    toYData: 300,
    toYTick: 300,
    ticks: ['A', 'B', 'C', 'D'],
  });
  expect(before.place).toEqual({ x: before.x, y: before.y });
  expect(before.plotArea).toMatchObject({ x: before.offset.left, y: before.offset.top });
  expect(target.querySelector('.recharts-zIndex-layer_950 .probe')).not.toBeNull();

  await move('.first', before.x);
  expect(probe()).toMatchObject({ isActive: true, label: 'B', points: [{ name: 'B', uv: 200 }] });
  expect(probe().coordinate.x).toBeCloseTo(before.x);
  model.data = rows(2);
  await settle();
  expect(probe().xDomain).toEqual(['A', 'B']);
});

it('the place of a data point is the middle of its bar', async () => {
  await start({ data: rows(4), second: rows(4) });
  const bar = target.querySelectorAll<SVGGraphicsElement>('.second .recharts-rectangle')[1]!.getBBox();
  const place = JSON.parse(target.querySelector('.second .place')!.textContent!);
  expect(place.x).toBeCloseTo(bar.x + bar.width / 2, 0);
  expect(place.y).toBeCloseTo(bar.y, 0);
});
