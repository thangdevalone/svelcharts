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
  expect(target.querySelectorAll('clipPath[id$="reveal"]')).toHaveLength(0);
  advanceTo(5000);
  expect(line().getAttribute('data-moving')).toBe('false');
  expect(line().getAttribute('stroke-opacity')).toBe('1');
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
