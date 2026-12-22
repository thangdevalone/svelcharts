import { describe, expect, it } from 'vitest';
import { compare } from '../../src/compare.js';
import { draw } from '../../src/drawing.js';
import { node } from '../../src/fixture.js';
import { fixtures } from '../../src/fixtures.js';
import { parsePath } from '../../src/path.js';
import { renderRecharts } from '../../src/renderRecharts.js';

describe('parsePath', () => {
  it.each([
    ['M1,2v3h4z', 'M1,2L1,5L5,5Z'],
    ['m1 2 3 4', 'M1,2L4,6'],
    ['M0,0c1,1,2,2,3,3s1,1,2,2', 'M0,0C1,1,2,2,3,3S4,4,5,5'],
    ['M10,10a5,5,0,0110,0', 'M10,10A5,5,0,0,1,20,10'],
    ['M.5-.5L1e1,2', 'M0.5,-0.5L10,2'],
    ['', ''],
  ])('%s', (input, expected) => {
    const text = parsePath(input)
      .map(({ code, args }) => code + args.join())
      .join('');
    expect(text).toBe(expected);
  });

  it('refuses NaN', () => {
    expect(() => parsePath('M0,0LNaN,3')).toThrow();
  });
});

describe('a full Recharts chart', () => {
  const chart = fixtures.find(({ name }) => name === 'LineChart')!.root;

  it('is extracted completely and repeatably', async () => {
    const first = await draw(renderRecharts, chart);
    const texts = first.filter(({ tag }) => tag === 'text').map(({ text }) => text);
    expect(texts).toEqual(['A', 'B', 'C', 'D', 'E', '0', '250', '500', '750', '1000']);
    expect(first.filter(({ tag }) => tag === 'circle')).toHaveLength(10);
    expect(first.filter(({ tag }) => tag === 'path').map(({ shape }) => shape)).toEqual(['MCCCC', 'MCCCC']);
    expect(compare(first, await draw(renderRecharts, chart))).toEqual([]);
  });

  it.each([
    ['a shifted line', { width: 501 }],
    ['another curve type', { type: 'linear' }],
    ['another colour', { stroke: 'red' }],
  ])('reports %s', async (_, change) => {
    const line = chart.children!.at(-1)!;
    const changed =
      'width' in change
        ? { ...chart, props: { ...chart.props, ...change } }
        : { ...chart, children: [...chart.children!.slice(0, -1), node('Line', { ...line.props, ...change })] };
    expect(compare(await draw(renderRecharts, chart), await draw(renderRecharts, changed))).not.toEqual([]);
  });
});
