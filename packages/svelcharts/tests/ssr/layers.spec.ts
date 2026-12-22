import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import App from '../arch/App.svelte';
import IdApp from '../arch/IdApp.svelte';
import type { MiniChartState } from '../arch/MiniChartState.svelte.js';
import { makeData } from '../arch/model.svelte.js';

const html = (props = {}) => render(App, { props }).body.replace(/<!--[\s\S]*?-->/g, '');
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;

describe('server rendering', () => {
  it('paints the whole chart, including the grid that precedes the axes', () => {
    const body = html({ middle: true });
    expect(count(body, /<line /g)).toBe(5);
    expect(count(body, /<path [^>]*d="M/g)).toBe(3);
    expect(count(body, /<li>/g)).toBe(3);
    expect(count(body, /<text x=/g)).toBe(7 + 5);
    expect(body).not.toMatch(/NaN|undefined/);
  });

  it('orders layers by zIndex, with the children as layer 0', () => {
    const order = [...html().matchAll(/zIndex-layer_(-?\d+)|class="children"/g)].map((match) => match[1] ?? '0');
    expect(order).toEqual(['-100', '0', '400', '500', '1200']);
  });

  it('gives a painted snippet the context of the place it was declared in', () => {
    expect(html()).toContain('>dark</text>');
  });

  it('computes each scale once per pass', () => {
    let chart!: MiniChartState;
    html({ onchart: (c: MiniChartState) => (chart = c) });
    expect(chart.runs).toMatchObject({ offset: 1, 'scale:xAxis': 1, 'scale:yAxis': 1, 'domain:yAxis': 1, points: 2 });
  });

  it('is deterministic and never repeats an id', () => {
    const body = html({ charts: 3, middle: true });
    expect(html({ charts: 3, middle: true })).toBe(body);
    const ids = [...body.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives a component the same generated id where it is declared and where it is painted', () => {
    const { body } = render(IdApp);
    const ids = (name: string) =>
      [...body.matchAll(new RegExp(`class="${name}" data-id="([^"]+)"`, 'g'))].map((m) => m[1]);
    expect(ids('declared')).toHaveLength(2);
    expect(ids('painted')).toEqual(ids('declared'));
  });

  it('survives empty data', () => {
    expect(html({ data: [] })).not.toMatch(/NaN|undefined/);
  });

  it('stays fast enough to render per request', () => {
    const data = makeData(1000);
    html({ data });
    const start = performance.now();
    for (let i = 0; i < 20; i++) html({ data });
    // About 2 ms on a desktop. The margin only catches a change in complexity.
    expect((performance.now() - start) / 20).toBeLessThan(100);
  });
});
