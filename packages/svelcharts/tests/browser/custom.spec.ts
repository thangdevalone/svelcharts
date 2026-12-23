import { mount, unmount } from 'svelte';
import { afterEach, beforeEach, expect, it } from 'vitest';
import CustomApp from '../arch/CustomApp.svelte';
import { CustomModel } from '../arch/customModel.svelte.js';
import { fakeClock, settle } from './chartTools.js';

let target: HTMLElement;
let app: Record<string, unknown> | undefined;
let restoreClock: (() => void) | undefined;

beforeEach(() => {
  target = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  if (app) unmount(app);
  target.remove();
  restoreClock?.();
  restoreClock = undefined;
});
const start = async (changes: Partial<CustomModel> = {}) => {
  const model = Object.assign(new CustomModel(), changes);
  app = mount(CustomApp, { target, props: { model } });
  await settle();
  return model;
};
const bars = () => [...target.querySelectorAll('.recharts-rectangle')].map((bar) => bar.getAttribute('fill'));

it('snippets draw a line and an area, and know how much of them has appeared', async () => {
  const { advanceTo, restore } = fakeClock();
  restoreClock = restore;
  await start({ animate: true });
  const line = () => target.querySelector('.own-line')!;
  expect(line().getAttribute('data-moving')).toBe('true');
  expect(line().getAttribute('stroke-opacity')).toBe('0');
  expect(line().hasAttribute('stroke-dasharray')).toBe(false);
  expect(target.querySelectorAll('.recharts-line .recharts-curve')).toHaveLength(1);
  expect(target.querySelectorAll('.own-area')).toHaveLength(1);
  expect(target.querySelector('.own-area')!.closest('[clip-path*="reveal"]')).toBeNull();
  expect(target.querySelector('.recharts-area-curve')!.closest('[clip-path*="reveal"]')).not.toBeNull();
  advanceTo(5000);
  expect(line().getAttribute('data-moving')).toBe('false');
  expect(line().getAttribute('stroke-opacity')).toBe('1');
});

it('snippets can keep the entrance with the shapes of the library', async () => {
  const { advanceTo, restore } = fakeClock();
  restoreClock = restore;
  const model = await start({ animate: true, keepsEntrance: true });
  const line = () => target.querySelector('.own-line')!;
  const uncovered = () => target.querySelector('.own-area')!.previousElementSibling?.querySelector('rect');
  expect(line().getAttribute('stroke-dasharray')).toBe('0 1');
  expect(uncovered()!.getAttribute('width')).toBe('0');
  advanceTo(750);
  const drawn = parseFloat(line().getAttribute('stroke-dasharray')!);
  expect(drawn).toBeGreaterThan(0.3);
  expect(drawn).toBeLessThan(1);
  expect(Number(uncovered()!.getAttribute('width'))).toBeCloseTo(drawn * 290);
  model.dashes = '7 3';
  await settle();
  expect(line().getAttribute('stroke-dasharray')).toMatch(/^7px, 3px, 7px/);
  expect(line().hasAttribute('pathLength')).toBe(false);
  advanceTo(5000);
  expect(line().getAttribute('stroke-dasharray')).toBe('7 3');
  expect(target.querySelector('.own-area')!.hasAttribute('clip-path')).toBe(false);
  expect(target.querySelectorAll('clipPath[id$="reveal"]')).toHaveLength(0);
});

it('cells colour single bars, and follow when they change', async () => {
  const model = await start();
  expect(bars()).toEqual(['red', 'green', 'blue']);
  model.colors = ['gold'];
  await settle();
  expect(bars()).toEqual(['gold', 'grey', 'grey']);
  model.colors = [];
  await settle();
  expect(bars()).toEqual(['grey', 'grey', 'grey']);
  model.colors = ['red', 'green'];
  await settle();
  expect(bars()).toEqual(['red', 'green', 'grey']);
});
