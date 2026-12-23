import * as d3 from 'd3-scale';
import Reference from 'decimal.js-light';
import lodashSortBy from 'es-toolkit/compat/sortBy';
import { describe, expect, it } from 'vitest';
import * as own from '../../src/lib/core/util/scale/d3Scales.js';
import { sortBy } from '../../src/lib/core/util/sortBy.js';
import Decimal from '../../src/lib/core/util/scale/util/Decimal.js';

/** The same numbers in every run. */
function createRandom(seed: number) {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** Small and large, whole and broken, positive and negative. */
    number() {
      const size = 10 ** Math.round(next() * 16 - 8);
      const value = (next() * 2 - 1) * size;
      const kind = next();
      return kind < 0.1 ? 0 : kind < 0.4 ? Math.round(value) : kind < 0.7 ? Number(value.toFixed(2)) : value;
    },
    int: (max: number) => Math.floor(next() * max),
  };
}
type Random = ReturnType<typeof createRandom>;
const list = <T>(length: number, create: () => T) => Array.from({ length }, create);

/** Reads everything that a chart asks a scale for. */
const read = (scale: d3.ScaleContinuousNumeric<number, number>, probes: unknown[]) => ({
  domain: scale.domain(),
  range: scale.range(),
  values: probes.map((value) => scale(value as number)),
  back: scale.range().map((position) => scale.invert(position)),
  ticks: [undefined, 2, 5, 11].map((count) => scale.ticks(count)),
});

const continuous = {
  scaleLinear: (random: Random) => list(2 + random.int(3), random.number),
  scalePow: (random: Random) => list(2, random.number),
  scaleSqrt: (random: Random) => list(2, random.number),
  scaleSymlog: (random: Random) => list(2, random.number),
  scaleLog(random: Random) {
    const sign = random.next() < 0.3 ? -1 : 1;
    return list(2, () => sign * (Math.abs(random.number()) + 1e-9));
  },
};

describe('scales are those of d3-scale', () => {
  it.each(Object.keys(continuous) as (keyof typeof continuous)[])('%s', (name) => {
    const random = createRandom(name.length);
    for (let i = 0; i < 4000; i++) {
      let domain = continuous[name](random);
      if (domain.length > 2) domain = domain.sort((a, b) => a - b);
      if (random.next() < 0.3) domain.reverse();
      const range = list(random.next() < 0.9 ? domain.length : 2, () => random.int(1000));
      const probes = [...domain, ...list(4, random.number), null, undefined, NaN, '12', 'x', new Date(5)];
      const expected = (d3[name] as typeof d3.scaleLinear)().domain(domain).range(range);
      const actual = own[name]().domain(domain).range(range) as never as typeof expected;
      expect(read(actual, probes), JSON.stringify({ domain, range })).toEqual(read(expected, probes));
      expect(read(actual.copy(), probes)).toEqual(read(actual, probes));
    }
  });

  it.each(['scaleBand', 'scalePoint'] as const)('%s', (name) => {
    const random = createRandom(name.length);
    const time = new Date(2026, 1, 1);
    for (let i = 0; i < 4000; i++) {
      const values = ['a', 'b', 'c', 1, '1', null, undefined, 2.5, time, new Date(time), new Date(5), true];
      const domain = list(random.int(12), () => values[random.int(values.length)]) as string[];
      const range = [random.number(), random.number()] as [number, number];
      const expected = (d3[name] as typeof d3.scaleBand)().domain(domain).range(range);
      const actual = own[name]().domain(domain).range(range);
      for (const scale of [actual, actual.copy()]) {
        expect(scale.domain()).toEqual(expected.domain());
        expect(scale.range()).toEqual(expected.range());
        const positions = [...values, 'missing'].map((value) => scale(value));
        const wanted = [...values, 'missing'].map((value) => expected(value as string));
        positions.forEach((position, k) => {
          if (wanted[k] === undefined) expect(position).toBeUndefined();
          else expect(position).toBeCloseTo(wanted[k]!, 6);
        });
        expect(scale.bandwidth()).toBeCloseTo(expected.bandwidth(), 6);
      }
    }
  });
});

describe('Decimal calculates like decimal.js-light', () => {
  const random = createRandom(7);
  const pairs = list(40_000, () => [random.number(), random.number()] as const);

  it.each(['add', 'sub', 'mul', 'div', 'mod'] as const)('%s', (operation) => {
    for (const [a, b] of pairs) {
      if (b === 0 && (operation === 'div' || operation === 'mod')) continue;
      const expected = new Reference(a)[operation](b);
      const actual = new Decimal(a)[operation](b);
      expect(actual.toNumber() + 0, `${a} ${operation} ${b}`).toBe(expected.toNumber() + 0);
      // And with the result, which can have more digits than a number.
      expect(actual.div(3).add(a).toNumber() + 0).toBe(expected.div(3).add(a).toNumber() + 0);
    }
  });

  it('log10, pow and comparisons', () => {
    for (const [a, b] of pairs) {
      const [x, y] = [new Decimal(a), new Reference(a)];
      expect([x.lt(b), x.lte(b), x.gt(b), x.isint()]).toEqual([y.lt(b), y.lte(b), y.gt(b), y.isint()]);
      if (a !== 0) expect(Math.floor(x.abs().log10()), `log of ${a}`).toBe(Math.floor(y.abs().log(10).toNumber()));
    }
    for (let i = -30; i <= 30; i++) {
      expect(new Decimal(10).pow(i).toNumber()).toBe(new Reference(10).pow(i).toNumber());
      for (const value of [`9.999999999999999e${i}`, `1e${i}`, `1.0000000000000002e${i}`].map(Number)) {
        const expected = Math.floor(new Reference(value).log(10).toNumber());
        expect(Math.floor(new Decimal(value).log10()), `log of ${value}`).toBe(expected);
      }
    }
  });
});

it('sortBy sorts like that of lodash', () => {
  const random = createRandom(3);
  const values = [null, undefined, NaN, 'b', 'a', 'B', '10', 9, 10, -1, Infinity, new Date(3), new Date(2)];
  for (let i = 0; i < 2000; i++) {
    const items = list(random.int(12), () => ({ a: { b: values[random.int(values.length)] }, i: random.int(99) }));
    expect(sortBy(items, 'a.b')).toEqual(lodashSortBy(items, 'a.b'));
    expect(sortBy(items, (item) => item.a.b)).toEqual(lodashSortBy(items, (item) => item.a.b));
  }
});
