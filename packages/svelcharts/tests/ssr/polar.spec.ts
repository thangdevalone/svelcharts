import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import MixedApp from '../arch/MixedApp.svelte';
import PolarApp, { type PolarKind } from '../arch/PolarApp.svelte';

const html = (props = {}) => render(PolarApp, { props }).body.replace(/<!--[\s\S]*?-->/g, '');
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;
const kinds: PolarKind[] = ['pie', 'pies', 'radar', 'range', 'radialBar', 'centricBar'];

describe('round charts on the server', () => {
  it.each(kinds)('%s is complete, the same every time, and shows the final state of its animation', (kind) => {
    const body = html({ kind });
    expect(body).not.toMatch(/NaN|undefined|Infinity|\[object/);
    expect(html({ kind })).toBe(body);
    expect(html({ kind, animate: true })).toBe(body);
  });

  it('draws sectors, labels along the arc and in the middle', () => {
    const body = html();
    expect(count(body, /recharts-pie-sector/g)).toBe(3);
    expect(count(body, /recharts-pie-label-text/g)).toBe(3);
    const used = [...body.matchAll(/<textPath href="#([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(used).size).toBe(3);
    for (const id of used) expect(body).toContain(`<path id="${id}"`);
    expect(body).toMatch(/>Total<\/tspan>/);
  });

  it('draws the grid below the radar, at the ticks of the axes', () => {
    const body = html({ kind: 'radar' });
    expect(count(body, /recharts-polar-grid-concentric-polygon/g)).toBe(5);
    expect(body.indexOf('recharts-polar-grid')).toBeLessThan(body.indexOf('recharts-radar-polygon'));
    expect(body).toMatch(/>Points<\/tspan>/);
  });

  it.each(kinds)('%s survives odd data', (kind) => {
    for (const data of [
      [],
      [{}],
      [{ name: 'A', value: null, other: 'x', range: [null, 3] }],
      [{ name: 'A', value: 0, other: 0, range: [0, 0] }],
      [{ name: 'A', value: -5, other: -1, range: [-3, 3] }, { value: 9 }],
      [{ name: 'A', value: Infinity }, { value: NaN }],
      [null, { value: 1 }],
    ]) {
      expect(html({ kind, data })).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
    }
  });
});

it('explains which series belong in which chart', () => {
  expect(() => render(MixedApp, { props: { isRound: false } }).body).toThrow(
    /<Pie> has to be placed inside a round chart/,
  );
  expect(() => render(MixedApp, { props: { isRound: true } }).body).toThrow(/<PieChart> has no x and y axis/);
});
