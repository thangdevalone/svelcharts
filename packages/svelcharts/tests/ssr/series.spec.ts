import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import SeriesApp, { type SeriesKind } from '../arch/SeriesApp.svelte';

const html = (props = {}) => render(SeriesApp, { props }).body.replace(/<!--[\s\S]*?-->/g, '');
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;
const kinds: SeriesKind[] = ['bar', 'stack', 'area', 'range', 'scatter', 'composed', 'references'];

describe('on the server', () => {
  it.each(kinds)('%s is complete, the same every time, and shows the final state of its animation', (kind) => {
    const body = html({ kind });
    expect(body).not.toMatch(/NaN|undefined|Infinity|\[object/);
    expect(html({ kind })).toBe(body);
    expect(html({ kind, animate: true })).toBe(body);
  });

  it('draws bars, their background, labels, errors and the title of the axis', () => {
    const body = html();
    expect(count(body, /recharts-bar-rectangle"/g)).toBe(8);
    expect(count(body, /recharts-bar-background-rectangle/g)).toBe(4);
    expect(count(body, /recharts-layer recharts-errorBar /g) + count(body, /recharts-layer recharts-errorBar"/g)).toBe(
      4,
    );
    expect(body).toMatch(/>400<\/tspan>/);
    expect(body).toMatch(/>Name<\/tspan>/);
    // The background is a layer below the children, which only the pass before painting makes possible.
    expect(body.indexOf('bar-background')).toBeLessThan(body.indexOf('recharts-bar-rectangles'));
  });

  it('clips every bar of a BarStack to an outline that exists', () => {
    const body = html({ kind: 'stack' });
    const used = [...body.matchAll(/clip-path="url\(#([^)]+)\)"/g)].map((match) => match[1]);
    expect(new Set(used).size).toBe(4);
    for (const id of used) expect(body).toContain(`<clipPath id="${id}">`);
  });

  it('extends the axis to a reference line', () => {
    expect(html({ kind: 'references' })).toMatch(/>1000<\/tspan>/);
  });

  it.each(kinds)('%s survives odd data', (kind) => {
    for (const data of [
      [],
      [{}],
      [{ name: 'A', uv: null, pv: 'x', range: [null, 3], error: NaN }],
      [null, { uv: 1 }],
    ]) {
      expect(html({ kind, data })).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
    }
  });
});
