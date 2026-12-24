import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import DiagramApp from '../arch/DiagramApp.svelte';
import { DiagramModel } from '../arch/diagramModel.svelte.js';
import { fakeClock, readTooltip, send, settle } from './chartTools.js';
import { touchMove } from './touch.js';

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

const start = async (changes: Partial<DiagramModel> = {}) => {
  const model = Object.assign(new DiagramModel(), changes);
  app = mount(DiagramApp, { target, props: model });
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
const surface = () => target.querySelector<SVGSVGElement>('.recharts-wrapper > .recharts-surface')!;
const tooltip = () => readTooltip(target);
const press = async (key: string) => {
  surface().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  await settle();
};

describe('hydration', () => {
  it.each(['treemap', 'nest', 'sankey', 'sunburst'] as const)(
    '%s takes over the markup of the server without a change or a warning',
    async (kind) => {
      const props = { kind, animate: true };
      target.innerHTML = await commands.renderOnServer('/tests/arch/DiagramApp.svelte', props);
      const read = () => all('.recharts-surface > g path').map((path) => path.getAttribute('d'));
      const shapes = read();
      const first = surface();
      app = hydrate(DiagramApp, { target, props });
      flushSync();
      expect(surface()).toBe(first);
      expect(read()).toEqual(shapes);
      expect(shapes.length).toBeGreaterThan(3);
    },
  );
});

describe('Funnel', () => {
  const steps = () => all('.recharts-trapezoid').map((path) => Math.round(path.getBBox().width));

  it('opens from the middle of every step, and moves to new values', async () => {
    const advanceTo = clock();
    const model = await start({ animate: true });
    advanceTo(300);
    const half = steps();
    expect(all('.recharts-label-list')).toHaveLength(0);
    advanceTo(900);
    expect(steps()[0]).toBeGreaterThan(half[0]!);
    expect(all('.recharts-label-list text').map((text) => text.textContent!.trim())).toEqual(['A', 'B', 'C']);
    model.data = [{ name: 'A', value: 10 }];
    flushSync();
    advanceTo(4000);
    expect(steps()).toHaveLength(1);
  });

  it('shows the tooltip of the step under the pointer and tells the shape', async () => {
    const onclick = vi.fn();
    await start({ shape: true, active: true, onclick });
    const step = all('.recharts-funnel-trapezoid')[1]!;
    await send(step, 'mouseenter');
    expect(tooltip()).toBe('B : 200');
    expect(all('.custom[data-active="true"]').map((shape) => shape.dataset.index)).toEqual(['1']);
    await send(step, 'click');
    expect(onclick).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ name: 'B', payload: expect.objectContaining({ value: 200 }) }),
      1,
      expect.any(MouseEvent),
    );
    await send(step, 'mouseleave');
    expect(tooltip()).toBe('');
  });

  it('can be explored with the arrow keys', async () => {
    await start();
    surface().focus();
    await settle();
    await press('ArrowRight');
    await press('ArrowRight');
    await press('ArrowRight');
    expect(tooltip()).toBe('C : 100');
  });
});

describe('Treemap', () => {
  const tiles = () => all('.recharts-treemap path.recharts-rectangle');

  it('appears in place, one tile after the other, and moves tiles to new places', async () => {
    const advanceTo = clock();
    const model = await start({ kind: 'treemap', animate: true });
    const shares = () =>
      all('[class*="recharts-treemap-depth-"]').map((tile) => Number(tile.getAttribute('opacity') ?? 1));
    const place = () => tiles().map((tile) => tile.getBBox().x);
    const start0 = place();
    expect(shares().every((share) => share === 0)).toBe(true);
    advanceTo(250);
    expect(shares()[0]).toBeGreaterThan(shares().at(-1)!);
    advanceTo(600);
    expect(shares().every((share) => share === 1)).toBe(true);
    expect(place()).toEqual(start0);
    expect(all('.recharts-label').map((label) => label.textContent!.trim())).toContain('A');
    model.data = [{ name: 'A', value: 1 }];
    flushSync();
    advanceTo(3100);
    expect(tiles()).toHaveLength(2);
    expect(tiles()[1]!.getBBox().width).toBeCloseTo(400, 0);
  });

  it('has a tooltip for every tile, also for nested ones', async () => {
    const onmouseenter = vi.fn();
    await start({ kind: 'treemap', onmouseenter });
    const [inner] = all('.recharts-treemap-depth-2');
    await send(inner!, 'mouseenter');
    expect(tooltip()).toBe('B1 : 150');
    expect(onmouseenter).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ name: 'B1', depth: 2 }),
      expect.any(MouseEvent),
    );
    await send(inner!, 'mouseleave');
    expect(tooltip()).toBe('');
  });

  it('can be explored with the arrow keys, tile by tile', async () => {
    await start({ kind: 'treemap' });
    surface().focus();
    await settle();
    const seen = [tooltip()];
    for (let i = 0; i < 4; i++) {
      await press('ArrowRight');
      seen.push(tooltip());
    }
    expect(seen).toEqual(['A : 300', 'B1 : 150', 'B2 : 50', 'C : 100', 'C : 100']);
  });

  it('opens a tile on a click, and leads back', async () => {
    const onclick = vi.fn();
    const model = await start({ kind: 'nest', onclick });
    const names = () => all('.recharts-label').map((label) => label.textContent!.trim());
    const boxes = () => [...target.querySelectorAll<HTMLButtonElement>('.recharts-treemap-nest-index-box')];
    expect(names()).toEqual(['A', 'B', 'C']);
    expect(surface().getBoundingClientRect().height).toBeCloseTo(270, 0);
    await send(all('.recharts-treemap-depth-1')[0]!, 'click'); // has no children
    expect(names()).toEqual(['A', 'B', 'C']);
    await send(all('.recharts-treemap-depth-1')[1]!, 'click');
    expect(names()).toEqual(['B1', 'B2']);
    expect(boxes().map((box) => box.textContent!.trim())).toEqual(['root', 'B']);
    await send(all('.recharts-treemap-depth-1')[1]!, 'mouseenter');
    expect(tooltip()).toBe('B2 : 50');
    boxes()[0]!.click();
    await settle();
    expect(names()).toEqual(['A', 'B', 'C']);
    expect(onclick).toHaveBeenCalledTimes(2);

    await send(all('.recharts-treemap-depth-1')[1]!, 'click');
    model.data = [{ name: 'Z', value: 1 }];
    await settle();
    expect(names()).toEqual(['Z']); // what was open belonged to the old data
  });
});

describe('Sankey', () => {
  it('has a tooltip for nodes and links', async () => {
    const onclick = vi.fn();
    await start({ kind: 'sankey', onclick });
    const [links, nodes] = ['links', 'nodes'].map((name) => all(`.recharts-sankey-${name} > g`));
    await send(nodes![0]!, 'mouseenter');
    expect(tooltip()).toBe('A : 40');
    await send(links![1]!, 'mouseenter');
    expect(tooltip()).toBe('A - C : 10');
    await send(links![1]!, 'click');
    expect(onclick).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ index: 1, payload: expect.objectContaining({ value: 10 }) }),
      'link',
      expect.any(MouseEvent),
    );
  });

  it('can be explored with the arrow keys: nodes first, then links', async () => {
    await start({ kind: 'sankey' });
    surface().focus();
    await settle();
    const seen = [tooltip()];
    for (let i = 0; i < 4; i++) {
      await press('ArrowRight');
      seen.push(tooltip());
    }
    expect(seen).toEqual(['A : 40', 'B : 30', 'C : 10', 'A - B : 30', 'A - C : 10']);
  });

  it('follows new data', async () => {
    const model = await start({ kind: 'sankey' });
    model.flows = { nodes: [{ name: 'X' }, { name: 'Y' }], links: [{ source: 0, target: 1, value: 1 }] };
    await settle();
    expect(all('.recharts-sankey-node')).toHaveLength(2);
    expect(all('.recharts-label').map((label) => label.textContent!.trim())).toEqual(['X', 'Y']);
  });
});

describe('SunburstChart', () => {
  it('has a tooltip for every ring, by pointer and by key', async () => {
    const onclick = vi.fn();
    await start({ kind: 'sunburst', onclick });
    const sectors = all('.recharts-sunburst > g');
    expect(sectors).toHaveLength(5);
    await send(sectors[2]!, 'mouseenter');
    expect(tooltip()).toBe('B1 : 150');
    await send(sectors[2]!, 'click');
    expect(onclick).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ name: 'B1', tooltipIndex: '[1]children[0]' }),
      expect.any(MouseEvent),
    );
    await send(sectors[2]!, 'mouseleave');
    surface().focus();
    await settle();
    expect(tooltip()).toBe('A : 300');
    await press('ArrowRight');
    await press('ArrowRight');
    expect(tooltip()).toBe('B1 : 150');
  });

  it.each([false, true])(
    'shows the steps of a funnel by pointer, finger and keyboard, with data of its own: %s',
    async (ownData) => {
      await start({ kind: 'funnel', ownData });
      const step = all('.recharts-funnel-trapezoid')[1]!;
      await send(step, 'mouseenter');
      expect(tooltip()).toMatch(/B : 200/);
      await send(step, 'mouseleave');
      const { left, top, width, height } = all('.recharts-funnel-trapezoid')[2]!.getBoundingClientRect();
      // Next to the label in the middle.
      touchMove(step, left + width * 0.3, top + height / 2);
      await settle();
      expect(tooltip()).toMatch(/C : 100/);
      await press('ArrowRight');
      expect(tooltip()).toMatch(/: \d+/);
    },
  );

  it('finds the shape under a finger', async () => {
    await start({ kind: 'sunburst' });
    const sector = all('.recharts-sunburst > g')[0]!;
    const { left, top } = surface().getBoundingClientRect();
    const box = (sector.firstElementChild as SVGPathElement).getPointAtLength(30);
    const center = { x: 200 + (box.x - 200) * 0.9, y: 150 + (box.y - 150) * 0.9 };
    touchMove(sector, left + center.x, top + center.y);
    await settle();
    expect(tooltip()).toMatch(/A : 300/);
  });
});
