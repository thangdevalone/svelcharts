import { flushSync, hydrate, mount, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from 'vitest/browser';
import App from '../arch/App.svelte';
import { AppModel, makeData } from '../arch/model.svelte.js';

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

/** MutationObserver callbacks are microtasks; what they change is flushed right after. */
const settle = async () => {
  flushSync();
  await Promise.resolve();
  await new Promise(requestAnimationFrame);
  flushSync();
};

const start = async (model = new AppModel()) => {
  app = mount(App, { target, props: model });
  await settle();
  return model;
};

const lines = () => [...target.querySelectorAll<SVGElement>('.line')].map((line) => line.dataset.key);
const legend = () => [...target.querySelectorAll('.legend li')].map((entry) => entry.textContent);
const html = () => target.innerHTML.replace(/<!--[\s\S]*?-->/g, '');
/** Markup with attributes in a fixed order: a node that is built again may carry the same ones in another order. */
const markup = (node: Element = target): string => {
  const attributes = [...node.attributes].map(({ name, value }) => ` ${name}="${value}"`).sort();
  const children = [...node.childNodes].map((child) =>
    child instanceof Element ? markup(child) : child instanceof Text ? child.data : '',
  );
  return `<${node.nodeName}${attributes.join('')}>${children.join('')}</>`;
};
const hover = (x: number) => {
  const chart = target.querySelector('.mini-chart')!;
  const { left, top } = chart.getBoundingClientRect();
  chart.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: left + x, clientY: top + 50 }));
  flushSync();
};

describe('hydration', () => {
  it('leaves the server markup unchanged and reuses all of it but the layers below the children', async () => {
    const props = { charts: 2, middle: true };
    target.innerHTML = await commands.renderOnServer('/tests/arch/App.svelte', props);
    const before = markup();
    const nodes = [...target.querySelectorAll('*')];
    expect(nodes.length).toBeGreaterThan(60);

    app = hydrate(App, { target, props });
    flushSync();
    expect(markup()).toBe(before);
    const replaced = nodes.filter((node) => !target.contains(node));
    expect(replaced.length).toBe(2 * 7); // per chart: the layer, the grid group and its five lines

    await settle();
    expect(markup()).toBe(before);
  });

  it('stays interactive', async () => {
    target.innerHTML = await commands.renderOnServer('/tests/arch/App.svelte', {});
    const model = new AppModel();
    app = hydrate(App, { target, props: model });
    await settle();
    model.middle = true;
    await settle();
    expect(lines()).toEqual(['uv', 'amt', 'pv']);
    hover(200);
    expect(target.querySelectorAll('.active-dot').length).toBe(3);
  });
});

describe('document order', () => {
  it('puts a line that appears in the middle in the middle', async () => {
    const model = await start();
    for (const [middle, expected] of [
      [true, ['uv', 'amt', 'pv']],
      [false, ['uv', 'pv']],
      [true, ['uv', 'amt', 'pv']],
    ] as const) {
      model.middle = middle;
      await settle();
      expect(lines()).toEqual(expected);
      expect(legend()).toEqual(expected);
    }
  });

  it('follows a keyed each block that inserts, swaps and removes', async () => {
    const model = await start();
    for (const extra of [['a'], ['b', 'a'], ['a', 'b'], ['b'], []]) {
      model.extra = extra;
      await settle();
      expect(lines()).toEqual(['uv', ...extra, 'pv']);
      expect(legend()).toEqual(['uv', ...extra, 'pv']);
    }
  });
});

describe('updates', () => {
  it('keeps scales alive after the line that first used them is gone', async () => {
    const model = await start();
    model.first = false;
    await settle();
    const path = target.querySelector('.line path')!.getAttribute('d');
    model.data = makeData(7).map((datum) => ({ ...datum, amt: 0, pv: Number(datum.pv) ** 2 }));
    await settle();
    expect(target.querySelector('.line path')!.getAttribute('d')).not.toBe(path);
    expect(model.chart.axis('yAxis').domain[1]).toBe(76 ** 2);
  });

  it('recomputes no geometry when only the stroke changes', async () => {
    const model = await start();
    model.chart.takeRuns();
    model.stroke = 'green';
    flushSync();
    expect(target.querySelector('.line path')!.getAttribute('stroke')).toBe('green');
    expect(model.chart.takeRuns()).toEqual({});
  });

  it('shows a layer that is already there on the first paint', async () => {
    const model = new AppModel();
    model.layer = 700;
    await start(model);
    expect(target.querySelector('.late')!.parentElement!.classList).toContain('recharts-zIndex-layer_700');
  });

  it('shows a layer that is created while the layers are being painted, and moves it', async () => {
    const model = await start();
    for (const zIndex of [700, 450]) {
      model.layer = zIndex;
      await settle();
      expect(target.querySelector('.late')!.parentElement!.classList).toContain(`recharts-zIndex-layer_${zIndex}`);
    }
    model.layer = null;
    await settle();
    expect(target.querySelector('.late')).toBeNull();
  });
});

describe('hover', () => {
  it.each([100, 5000])('recomputes no scale and no point with %i points', async (length) => {
    const model = new AppModel();
    model.data = makeData(length);
    await start(model);
    hover(100);
    model.chart.takeRuns();
    for (let i = 0; i < 100; i++) hover(101 + i * 2);
    expect(model.chart.takeRuns()).toEqual({ activeIndex: 100, tooltip: expect.any(Number) });
  });

  it('touches the same number of nodes however many points there are', async () => {
    const counts: number[] = [];
    for (const length of [100, 5000]) {
      const model = new AppModel();
      model.data = makeData(length);
      await start(model);
      hover(100);
      const observer = new MutationObserver(() => {});
      observer.observe(target, { subtree: true, childList: true, attributes: true, characterData: true });
      hover(300);
      counts.push(observer.takeRecords().length);
      observer.disconnect();
      unmount(app!);
      app = undefined;
    }
    expect(counts[0]).toBeGreaterThan(0);
    expect(counts[1]).toBe(counts[0]);
  });

  it('does not run the tooltip again within the same index', async () => {
    const model = await start();
    hover(200);
    model.chart.takeRuns();
    for (let i = 0; i < 50; i++) hover(200 + i / 100);
    expect(model.chart.takeRuns().tooltip).toBeUndefined();
  });

  it('survives data that shrinks or empties under the pointer', async () => {
    const model = await start();
    hover(390);
    model.data = makeData(2);
    await settle();
    expect(target.querySelector('.tooltip')!.textContent).toContain('P1');
    model.data = [];
    await settle();
    expect(target.querySelector('.tooltip')).toBeNull();
    expect(html()).not.toMatch(/NaN|undefined/);
  });
});

describe('cleanup', () => {
  it('leaves nothing registered or observed after unmounting', async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const model = await start();
    unmount(app!);
    app = undefined;
    flushSync();
    expect(html()).toBe('');
    expect([model.chart.axes, model.chart.items, model.chart.views]).toEqual([[], [], []]);
    expect(disconnect).toHaveBeenCalledOnce();
    disconnect.mockRestore();
  });
});
