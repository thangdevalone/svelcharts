import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import InteractionApp from '../arch/InteractionApp.svelte';
import { rows } from '../arch/interactionModel.svelte.js';

const html = (props = {}) =>
  render(InteractionApp, { props: { data: rows(11), ...props } }).body.replace(/<!--[\s\S]*?-->/g, '');

it('the server draws the chosen part of the data, and all of it inside the brush', () => {
  const body = html({ startIndex: 2, endIndex: 5 });
  expect(body).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
  expect(body.match(/recharts-line-dot[" ]/g)).toHaveLength(4);
  const [small, main] = [...body.matchAll(/recharts-line-curve[^>]* d="([^"]*)"/g)].map((match) => match[1]!);
  const points = [small, main].map((path) => path!.split('L').length).sort((a, b) => a - b);
  expect(points).toEqual([4, 11]);
});

it('hooks work on the server', () => {
  const [, text] = /class="probe">([^<]*)</.exec(html())!;
  const values = JSON.parse(text!.replaceAll('&quot;', '"'));
  expect(values).toMatchObject({ width: 500, isActive: false, xDomain: rows(11).map((row) => row.name), toX: 'B' });
});
