import { mount, unmount, type ComponentProps } from 'svelte';
import { afterEach, beforeEach, expect, it } from 'vitest';
import TooltipApp from '../arch/TooltipApp.svelte';
import { send, settle } from './chartTools.js';

let target: HTMLElement;
let app: Record<string, unknown> | undefined;

beforeEach(() => {
  target = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  if (app) unmount(app);
  target.remove();
});

const start = async (props: ComponentProps<typeof TooltipApp>) => {
  app = mount(TooltipApp, { target, props: { animationDuration: 30, isAnimationActive: true, ...props } });
  await settle();
};
const box = () => target.querySelector<HTMLElement>('.recharts-tooltip-wrapper')!;
const cursor = () => target.querySelector<SVGElement>('.recharts-tooltip-cursor')!;
const point = (x: number) => send(target.querySelector('.recharts-wrapper')!, 'mousemove', { x, y: 80 });
const pause = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

it('shows a heading, and a mark, a name and a value in every row', async () => {
  await start({ variant: 'card', indicator: 'line' });
  await point(150);
  expect(target.querySelector('.recharts-tooltip-label')!.textContent!.trim()).toBe('Feb');
  const rows = [...target.querySelectorAll('.recharts-tooltip-item')].map((row) =>
    row.textContent!.replace(/\s+/g, ' '),
  );
  expect(rows.map((row) => row.trim())).toEqual(['Orders 90', 'Visits 3,400']);
  const marks = [...target.querySelectorAll<HTMLElement>('.svelcharts-tooltip-indicator')];
  expect(marks.map(({ style }) => style.background)).toEqual(['blue', 'red']);
});

it('marks a point with its own colour, but not the line above it', async () => {
  await start({ kind: 'mixed', variant: 'card' });
  const colours = () =>
    [...target.querySelectorAll<HTMLElement>('.svelcharts-tooltip-indicator')].map(({ style }) => style.background);
  await point(150);
  expect(colours()).toEqual(['blue', 'green']);
  await point(50);
  expect(target.querySelector('svg.svelcharts-tooltip-indicator rect')!.getAttribute('fill')).toBe('url(#a)');
});

it('leaves out what is switched off, and formats the rest', async () => {
  await start({ variant: 'card', indicator: 'none', hideLabel: true, formatter: (value) => `€${String(value)}` });
  await point(150);
  expect(target.querySelector('.recharts-tooltip-label')).toBeNull();
  expect(target.querySelector('.svelcharts-tooltip-indicator')).toBeNull();
  expect(target.querySelector('.recharts-tooltip-item-value')!.textContent).toBe('€90');
});

it('takes its colours from CSS variables', async () => {
  target.style.setProperty('--tooltip-background', 'rgb(1, 2, 3)');
  await start({ variant: 'card' });
  await point(150);
  expect(getComputedStyle(target.querySelector('.svelcharts-tooltip-card')!).backgroundColor).toBe('rgb(1, 2, 3)');
});

it.each(['bar', 'line'] as const)('appears in its place, then glides together with the cursor: %s', async (kind) => {
  await start({ kind, variant: 'card' });
  expect(box().style.opacity).toBe('0');
  await point(50);
  expect(box().style.opacity).toBe('1');
  const from = box().style.transform;
  await pause(60);
  expect(box().style.transition).toContain('transform 30ms');
  const group = cursor().parentElement!;
  const shape = cursor().getAttribute('d');
  const place = group.style.transform;
  await point(150);
  expect(box().style.transform).not.toBe(from);
  // The same shape in another place. Only that can glide.
  expect(cursor().parentElement).toBe(group);
  expect(cursor().getAttribute('d')).toBe(shape);
  expect(group.style.transform).not.toBe(place);
});

it('keeps its content while it fades out', async () => {
  await start({ variant: 'card' });
  await point(150);
  await send(target.querySelector('.recharts-wrapper')!, 'mouseleave');
  expect(box().style.opacity).toBe('0');
  expect(box().style.visibility).toBe('hidden');
  expect(box().textContent).toContain('Feb');
});

it('does not move without animations', async () => {
  await start({ variant: 'card', isAnimationActive: false });
  await point(150);
  expect(box().style.transition).toBe('');
  expect(cursor().parentElement!.style.transition).toBe('');
});
