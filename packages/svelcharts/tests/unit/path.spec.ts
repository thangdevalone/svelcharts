import * as d3 from 'd3-shape';
import lodashGet from 'es-toolkit/compat/get';
import { describe, expect, it } from 'vitest';
import { drawCurve, drawSymbol, symbols } from '../../src/lib/core/shape/path.js';
import { get } from '../../src/lib/core/util/get.js';
import {
  stack,
  stackOffsetExpand,
  stackOffsetNone,
  stackOffsetSilhouette,
  stackOffsetWiggle,
} from '../../src/lib/core/util/stacks/stack.js';

const names = [
  ...['linear', 'linearClosed', 'basis', 'basisClosed', 'basisOpen', 'natural', 'bumpX', 'bumpY'],
  ...['monotoneX', 'monotoneY', 'step', 'stepBefore', 'stepAfter'],
];
const upper = (name: string) => name[0]!.toUpperCase() + name.slice(1);
const d3Curve = (name: string) => (d3 as unknown as Record<string, d3.CurveFactory>)[`curve${upper(name)}`]!;

/** The same numbers in the same order. The last digit may differ where the order of a sum does. */
function expectSame(ours: string, theirs: string | null) {
  const split = (path: string) => path.split(/(?<=[A-Za-z])|(?=[A-Za-z])|,/);
  const [a, b] = [split(ours), split(theirs ?? '')];
  expect(a.filter((part) => /[A-Za-z]$/.test(part) && !/\d/.test(part))).toEqual(
    b.filter((part) => /[A-Za-z]$/.test(part) && !/\d/.test(part)),
  );
  expect(a.length).toBe(b.length);
  a.forEach((part, i) => {
    if (part !== b[i]) expect(Number(part)).toBeCloseTo(Number(b[i]), 8);
  });
}

const random = (seed: number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};
const lists: Array<Array<[number, number]>> = [
  [[3, 4]],
  [
    [3, 4],
    [8, 2],
  ],
  [
    [3, 4],
    [8, 2],
    [12, 9],
  ],
  // Twice the same, and twice the same x.
  [
    [0, 5],
    [0, 5],
    [4, 5],
    [4, 9],
    [4, 9],
    [7, 1],
  ],
  [
    [5, 5],
    [5, 5],
  ],
  ...[4, 5, 6, 9, 40].map((count) => {
    const next = random(count);
    return Array.from({ length: count }, (_, i): [number, number] => [i * 10, next() * 100]);
  }),
];

describe('paths', () => {
  it.each(names)('draws the curve %s like d3', (name) => {
    for (const points of lists) {
      for (const list of [points, points.map(([x, y]): [number, number] => [y, x])]) {
        expectSame(drawCurve(name, list), d3.line().curve(d3Curve(name))(list));
        const base = list.map(([x], i): [number, number] => [x, 50 + (i % 3)]);
        const area = d3
          .area<[number, number]>()
          .x0((_, i) => base[i]![0])
          .y0((_, i) => base[i]![1])
          .x1((point) => point[0])
          .y1((point) => point[1]);
        expectSame(drawCurve(name, list, base), area.curve(d3Curve(name))(list));
      }
    }
  });

  it('draws curves that come from d3', () => {
    const points = lists.at(-1)!;
    for (const curve of [d3.curveCardinal, d3.curveCatmullRom.alpha(0.5), d3.curveBundle.beta(0.5)]) {
      expect(drawCurve(curve as d3.CurveFactory, points)).toBe(d3.line().curve(curve as d3.CurveFactory)(points));
    }
  });

  it.each(Object.keys(symbols))('draws the symbol %s like d3', (name) => {
    const theirs = (d3 as unknown as Record<string, d3.SymbolType>)[`symbol${upper(name)}`]!;
    for (const size of [1, 64, 333.3]) {
      expectSame(drawSymbol(symbols[name]!, size), d3.symbol(theirs, size)());
      expect(drawSymbol(theirs, size)).toBe(d3.symbol(theirs, size)());
    }
  });
});

describe('stacks', () => {
  const next = random(7);
  const keys = ['a', 'b', 'c'];
  const data = Array.from({ length: 12 }, (_, i) => ({
    a: next() * 9,
    b: i === 4 ? NaN : next() * 9,
    c: next() * 9 - 2,
  }));
  it.each([
    ['none', stackOffsetNone, d3.stackOffsetNone],
    ['expand', stackOffsetExpand, d3.stackOffsetExpand],
    ['silhouette', stackOffsetSilhouette, d3.stackOffsetSilhouette],
    ['wiggle', stackOffsetWiggle, d3.stackOffsetWiggle],
  ] as const)('puts series on each other with the offset %s like d3', (_, ours, theirs) => {
    for (const used of [keys, ['a'], []]) {
      const mine = stack(data, used, (entry, key) => entry[key], ours);
      const original = d3.stack<(typeof data)[number], string>().keys(used).offset(theirs)(data);
      expect(mine.length).toBe(original.length);
      mine.forEach((series, i) => {
        expect([series.key, series.index]).toEqual([original[i]!.key, original[i]!.index]);
        series.forEach((point, j) => {
          expect(point.data).toBe(data[j]);
          for (const side of [0, 1]) {
            const expected = original[i]![j]![side]!;
            if (Number.isNaN(expected)) expect(point[side]).toBeNaN();
            else expect(point[side]).toBeCloseTo(expected, 9);
          }
        });
      });
    }
  });
});

describe('get', () => {
  const object = { a: { b: [{ c: 1 }, null], 'x.y': 2 }, 'a.b': 3, 0: 4, none: null, '-1': 5 };
  it.each([
    ...[
      'a',
      'a.b',
      'a.b[0].c',
      'a.b.0.c',
      'a["x.y"]',
      "a['x.y']",
      'a.b[1].c',
      'a.b[2].c',
      'a.b.length',
      'none',
      'none.x',
    ],
    ...['0', 'missing', 'missing.deep[3]', '__proto__', 'constructor.prototype.x', '', '[0]', 0, -1, 7],
  ])('reads %s like lodash', (path) => {
    expect(get(object, path, 'fallback')).toEqual(lodashGet(object, path, 'fallback'));
    expect(get(object, path)).toEqual(lodashGet(object, path));
    expect(get(null, path, 1)).toBe(1);
  });
});
