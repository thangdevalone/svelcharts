import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import LineApp from '../arch/LineApp.svelte';
import ResponsiveApp from '../arch/ResponsiveApp.svelte';

const html = (props = {}) => render(LineApp, { props }).body.replace(/<!--[\s\S]*?-->/g, '');
const count = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].length;

describe('LineChart on the server', () => {
  it('is complete: lines, dots, axes, grid and legend', () => {
    const body = html();
    expect(count(body, /class="[^"]*recharts-line-curve/g)).toBe(2);
    expect(count(body, /recharts-line-dot[" ]/g)).toBe(8);
    expect(count(body, /<text /g)).toBe(4 + 5);
    expect(body).toContain('recharts-cartesian-grid-horizontal');
    expect(count(body, /recharts-legend-item-text/g)).toBe(2);
    expect(body).toContain('<title>Traffic</title>');
    expect(body).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('shows the final state although the line is animated', () => {
    expect(html({ animate: true })).toBe(html());
  });

  it('is deterministic', () => {
    expect(html({ middle: true })).toBe(html({ middle: true }));
  });

  it.each([
    ['no data', []],
    ['one point', [{ name: 'A', uv: 1 }]],
    ['missing values', [{ name: 'A' }, { name: 'B', uv: null, pv: 'x' }, {}]],
    [
      'zeros',
      [
        { name: 'A', uv: 0 },
        { name: 'B', uv: 0 },
      ],
    ],
    [
      'odd names',
      [
        { name: 'constructor', uv: 1 },
        { name: '__proto__', uv: 2 },
        { name: '<b>', uv: NaN },
      ],
    ],
  ])('survives %s', (_, data) => {
    const body = html({ data });
    expect(body).not.toMatch(/NaN(?!<)|undefined|Infinity|<b>/);
  });

  it('draws a responsive chart when it is told a size, and leaves room for it otherwise', () => {
    expect(render(ResponsiveApp, { props: { initial: true } }).body).toContain('recharts-line-curve');
    const body = render(ResponsiveApp).body;
    expect(body).toContain('recharts-responsive-container');
    expect(body).not.toContain('<svg');
  });
});
