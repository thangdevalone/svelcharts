import { flushSync, mount, unmount } from 'svelte';
import { expect, it } from 'vitest';
import { cdp, server } from 'vitest/browser';
import LateDerived from '../arch/LateDerived.svelte';
import MemoryApp from '../arch/MemoryApp.svelte';
import { MemoryModel, type Row } from '../arch/memoryModel.svelte.js';
import { send, settle } from './chartTools.js';

/** Only Chromium lets a page ask for a garbage collection. */
const test = it.runIf(server.browser === 'chromium');
const collectGarbage = async () => {
  // Svelte itself remembers the last value that was calculated while something went away, until the next time.
  const target = document.createElement('div');
  const app = mount(LateDerived, { target });
  flushSync();
  await unmount(app);
  await settle();
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 20));
    await (cdp() as unknown as { send(method: string): Promise<void> }).send('HeapProfiler.collectGarbage');
  }
};

let count = 0;
const createRow = (): Row => ({ name: `n${count++}`, a: 1 + (count % 7), b: 2 + (count % 5) });

/** Knows objects without keeping them. */
class Watched {
  #refs: { kind: string; ref: WeakRef<object> }[] = [];
  add(kind: string, objects: Iterable<object>) {
    for (const object of objects) this.#refs.push({ kind, ref: new WeakRef(object) });
  }
  get size() {
    return this.#refs.length;
  }
  get alive() {
    const kinds: Record<string, number> = {};
    for (const { kind, ref } of this.#refs) if (ref.deref()) kinds[kind] = (kinds[kind] ?? 0) + 1;
    return kinds;
  }
}

/** A function of its own, so that nothing of it stays on the stack. */
async function useCharts(watched: Watched) {
  const target = document.body.appendChild(document.createElement('div'));
  const model = new MemoryModel();
  const setRows = (rows: Row[]) => {
    watched.add('row', rows);
    model.rows = rows;
  };
  setRows(Array.from({ length: 6 }, createRow));
  const app = mount(MemoryApp, { target, props: { model } });
  await settle();
  for (const isFirst of [false, true, false]) {
    for (const wrapper of target.querySelectorAll('.recharts-wrapper')) await send(wrapper, 'mousemove');
    watched.add('element', target.querySelectorAll('*'));
    model.isFirst = isFirst;
    setRows(Array.from({ length: 6 }, createRow));
    await settle();
  }
  watched.add('element', target.querySelectorAll('*'));
  // Goes away in the middle of an animation, and with an open tooltip.
  await unmount(app);
  target.remove();
}

test('nothing stays behind when charts go away', async () => {
  const watched = new Watched();
  for (let i = 0; i < 3; i++) await useCharts(watched);
  expect(watched.size).toBeGreaterThan(1000);
  await collectGarbage();
  expect(watched.alive).toEqual({});
});

test('a chart that gets new data all the time lets go of the old', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  const model = new MemoryModel();
  const watched = new Watched();
  const app = mount(MemoryApp, { target, props: { model } });
  const stream = async (steps: number) => {
    for (let i = 0; i < steps; i++) {
      const row = createRow();
      watched.add('row', [row]);
      model.rows = [...model.rows.slice(-7), row];
      if (i % 25 === 0) model.isFirst = !model.isFirst;
      if (i % 10 === 0) await settle();
      else flushSync();
    }
    // Long enough for the animations to end: they hold the shapes that they start from.
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await settle();
    await collectGarbage();
    return { rows: watched.alive.row ?? 0, elements: target.querySelectorAll('*').length };
  };
  const early = await stream(100);
  const late = await stream(200);
  // Svelte keeps some previous values, also in a plain list. What matters is that they do not add up.
  expect(late.rows).toBeLessThanOrEqual(early.rows + model.rows.length);
  expect(late.rows).toBeLessThan(watched.size / 4);
  expect(late.elements).toBeLessThanOrEqual(early.elements * 1.1);
  await unmount(app);
  target.remove();
});
