import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import NewChartsApp, { kinds, type NewChartsAppProps } from '../arch/NewChartsApp.svelte';

const html = (props: NewChartsAppProps) => render(NewChartsApp, { props }).body.replace(/<!--[\s\S]*?-->/g, '');
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;

describe('charts that Recharts does not have, on the server', () => {
  it.each(kinds)('%s is complete, and the same every time', (kind) => {
    const body = html({ kind });
    expect(body).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
    expect(html({ kind })).toBe(body);
    expect(html({ kind, animate: true })).toBe(body);
  });
  it('draws all shapes', () => {
    expect(count(html({ kind: 'candles' }), /svelcharts-candle"/g)).toBe(3);
    expect(count(html({ kind: 'boxes' }), /svelcharts-box"/g)).toBe(2);
    expect(count(html({ kind: 'boxes' }), /svelcharts-outliers"/g)).toBe(1);
    expect(count(html({ kind: 'heatmap' }), /<rect/g)).toBe(4);
    expect(count(html({ kind: 'calendar' }), /<rect/g)).toBe(75);
    expect(count(html({ kind: 'regions' }), /svelcharts-map-region"/g)).toBeGreaterThan(170);
    expect(count(html({ kind: 'dots' }), /svelcharts-map-country"/g)).toBe(3);
    expect(count(html({ kind: 'dots' }), /svelcharts-map-line"/g)).toBe(1);
  });
  it.each(kinds)('%s survives odd data', (kind) => {
    for (const data of [
      [],
      [{}],
      [null, { x: 'a', y: null, value: 'x', id: 5, date: 'soon', values: ['a', null], open: 'x' }],
      [{ day: 1, open: 1, high: 1, low: 1, close: 1, values: [3], name: 'A', date: 0, id: 'VNM', lon: 0, lat: 0 }],
      [{ open: Infinity, high: 1, low: NaN, close: 2, values: [Infinity, NaN], value: Infinity, lon: 'x', lat: 900 }],
    ]) {
      expect(html({ kind, data })).not.toMatch(/="[^"]*(NaN|undefined|Infinity)/);
    }
  });
});
