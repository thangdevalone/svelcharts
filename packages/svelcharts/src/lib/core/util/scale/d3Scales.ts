// Ported from d3-scale 4.0.3 and d3-array 3.2.5 (ISC), Copyright 2010-2026 Mike Bostock. See THIRD_PARTY_NOTICES.md.

/*
 * The scales that axes use by name. They behave like those of d3-scale, but leave out what charts do not need:
 * interpolation of colours and formatting of ticks. That is most of the size of d3-scale and of what it depends on.
 */

type Numeric = number | { valueOf(): number };
type Transform = (x: number) => number;

const identity: Transform = (x) => x;

const normalize = (a: number, b: number): Transform => {
  const size = b - a;
  if (size) return (x) => (x - a) / size;
  const constant = Number.isNaN(size) ? NaN : 0.5;
  return () => constant;
};
const interpolateNumber =
  (a: number, b: number): Transform =>
  (t) =>
    a * (1 - t) + b * t;

/** Maps one list of numbers to another one, piece by piece. */
function createMap(from: readonly number[], to: readonly number[]): Transform {
  const last = Math.min(from.length, to.length) - 1;
  if (last < 2) {
    const [d0, d1] = from as [number, number];
    const [r0, r1] = to as [number, number];
    const isDescending = d1 < d0;
    const position = isDescending ? normalize(d1, d0) : normalize(d0, d1);
    const value = isDescending ? interpolateNumber(r1, r0) : interpolateNumber(r0, r1);
    return (x) => value(position(x));
  }
  const isDescending = from[last]! < from[0]!;
  const domain = isDescending ? [...from].reverse() : from;
  const range = isDescending ? [...to].reverse() : to;
  const pieces = Array.from({ length: last }, (_, i) => {
    const position = normalize(domain[i]!, domain[i + 1]!);
    const value = interpolateNumber(range[i]!, range[i + 1]!);
    return (x: number) => value(position(x));
  });
  return (x) => {
    let [low, high] = [1, last];
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (domain[middle]! <= x) low = middle + 1;
      else high = middle;
    }
    return pieces[low - 1]!(x);
  };
}

const e10 = Math.sqrt(50);
const e5 = Math.sqrt(10);
const e2 = Math.sqrt(2);

function getTickSpec(start: number, stop: number, count: number): [first: number, last: number, increment: number] {
  const step = (stop - start) / Math.max(0, count);
  const power = Math.floor(Math.log10(step));
  const error = step / Math.pow(10, power);
  const factor = error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1;
  let [i1, i2, increment] = [0, 0, 0];
  if (power < 0) {
    increment = Math.pow(10, -power) / factor;
    i1 = Math.round(start * increment);
    i2 = Math.round(stop * increment);
    if (i1 / increment < start) ++i1;
    if (i2 / increment > stop) --i2;
    increment = -increment;
  } else {
    increment = Math.pow(10, power) * factor;
    i1 = Math.round(start / increment);
    i2 = Math.round(stop / increment);
    if (i1 * increment < start) ++i1;
    if (i2 * increment > stop) --i2;
  }
  if (i2 < i1 && 0.5 <= count && count < 2) return getTickSpec(start, stop, count * 2);
  return [i1, i2, increment];
}

function getTicks(start: number, stop: number, count: number): number[] {
  if (!(count > 0)) return [];
  if (start === stop) return [start];
  const isReversed = stop < start;
  const [i1, i2, increment] = isReversed ? getTickSpec(stop, start, count) : getTickSpec(start, stop, count);
  if (!(i2 >= i1)) return [];
  return Array.from({ length: i2 - i1 + 1 }, (_, i) => {
    const at = isReversed ? i2 - i : i1 + i;
    return increment < 0 ? at / -increment : at * increment;
  });
}

export interface ContinuousScale {
  (value: Numeric | null | undefined): number | undefined;
  invert(position: number): number;
  domain(): number[];
  domain(domain: Iterable<Numeric>): this;
  range(): number[];
  range(range: Iterable<number>): this;
  ticks(count?: number): number[];
  copy(): ContinuousScale;
}

type TicksOf = (domain: number[], count: number) => number[];
const linearTicks: TicksOf = (domain, count) => getTicks(domain[0]!, domain[domain.length - 1]!, count);

/** `transforms` says how the values are bent before they are mapped, and back. It may depend on the domain. */
function createContinuous(
  transforms: (domain: readonly number[]) => readonly [there: Transform, back: Transform],
  initialDomain: number[] = [0, 1],
  ticksOf: TicksOf = linearTicks,
): ContinuousScale {
  let domain = initialDomain;
  let range = [0, 1];
  let output: Transform | undefined;
  let input: Transform | undefined;
  const reset = () => {
    output = input = undefined;
    return scale;
  };

  const scale = ((value: Numeric | null | undefined) => {
    if (value == null) return undefined;
    const x = +value;
    if (Number.isNaN(x)) return undefined;
    const [there] = transforms(domain);
    output ??= createMap(domain.map(there), range);
    return output(there(x));
  }) as ContinuousScale;
  scale.invert = (position) => {
    const [there, back] = transforms(domain);
    input ??= createMap(range, domain.map(there));
    return back(input(position));
  };
  scale.domain = ((next?: Iterable<Numeric>) => {
    if (!next) return domain.slice();
    domain = Array.from(next, Number);
    return reset();
  }) as ContinuousScale['domain'];
  scale.range = ((next?: Iterable<number>) => {
    if (!next) return range.slice();
    range = Array.from(next);
    return reset();
  }) as ContinuousScale['range'];
  scale.ticks = (count) => ticksOf(domain.slice(), count ?? 10);
  scale.copy = () => createContinuous(transforms, domain, ticksOf).range(range);
  return scale;
}

const straight = [identity, identity] as const;
export const scaleLinear = () => createContinuous(() => straight);
/** Like that of d3 without an exponent, which makes it linear. For another one, pass a scale of d3 itself. */
export const scalePow = scaleLinear;

const roots = [
  (x: number) => (x < 0 ? -Math.sqrt(-x) : Math.sqrt(x)),
  (x: number) => (x < 0 ? -x * x : x * x),
] as const;
export const scaleSqrt = () => createContinuous(() => roots);

const symlogs = [
  (x: number) => Math.sign(x) * Math.log1p(Math.abs(x)),
  (x: number) => Math.sign(x) * Math.expm1(Math.abs(x)),
] as const;
export const scaleSymlog = () => createContinuous(() => symlogs);

const logs = [Math.log, Math.exp] as const;
const negativeLogs = [(x: number) => -Math.log(-x), (x: number) => -Math.exp(-x)] as const;
const powerOfTen: Transform = (x) => (Number.isFinite(x) ? +`1e${x}` : x < 0 ? 0 : x);

const logTicks: TicksOf = (domain, count) => {
  const [first, last] = [domain[0]!, domain[domain.length - 1]!];
  const isReversed = last < first;
  const [low, high] = isReversed ? [last, first] : [first, last];
  const isNegative = domain[0]! < 0;
  const log: Transform = isNegative ? (x) => -Math.log10(-x) : Math.log10;
  // Whole powers are written as text, which is exact. Others are not.
  const power: Transform = (x) => {
    const of = (y: number) => (Number.isInteger(y) ? powerOfTen(y) : Math.pow(10, y));
    return isNegative ? -of(-x) : of(x);
  };
  let [i, j] = [log(low), log(high)];
  let ticks: number[] = [];
  if (j - i < count) {
    [i, j] = [Math.floor(i), Math.ceil(j)];
    for (; i <= j; ++i) {
      for (let step = 1; step < 10; ++step) {
        const k = low > 0 ? step : 10 - step;
        const tick = (low > 0 ? i < 0 : i > 0) ? k / power(-i) : k * power(i);
        if (tick < low) continue;
        if (tick > high) break;
        ticks.push(tick);
      }
    }
    if (ticks.length * 2 < count) ticks = getTicks(low, high, count);
  } else {
    ticks = getTicks(i, j, Math.min(j - i, count)).map(power);
  }
  return isReversed ? ticks.reverse() : ticks;
};
export const scaleLog = () => createContinuous((domain) => (domain[0]! < 0 ? negativeLogs : logs), [1, 10], logTicks);

export interface BandScale {
  (value: unknown): number | undefined;
  domain(): unknown[];
  domain(domain: Iterable<unknown>): this;
  range(): [number, number];
  range(range: Iterable<Numeric>): this;
  bandwidth(): number;
  copy(): BandScale;
}

/** Dates with the same time are the same category. */
const toKey = (value: unknown) => (value !== null && typeof value === 'object' ? value.valueOf() : value);

function createBand(isPoint: boolean): BandScale {
  let positions = new Map<unknown, number>();
  let domain: unknown[] = [];
  let range: [number, number] = [0, 1];
  let bandwidth = 1;
  const rescale = () => {
    const [start, stop] = range[1] < range[0] ? [range[1], range[0]] : range;
    const count = domain.length;
    const step = (stop - start) / Math.max(1, isPoint ? count - 1 : count);
    const first = start + (stop - start - step * (isPoint ? count - 1 : count)) * 0.5;
    bandwidth = isPoint ? 0 : step;
    const isReversed = range[1] < range[0];
    positions = new Map(
      domain.map((value, i) => [toKey(value), first + step * (isReversed ? count - 1 - i : i)] as const),
    );
    return scale;
  };

  const scale = ((value: unknown) => positions.get(toKey(value))) as BandScale;
  scale.domain = ((next?: Iterable<unknown>) => {
    if (!next) return domain.slice();
    const known = new Set<unknown>();
    domain = [...next].filter((value) => !known.has(toKey(value)) && known.add(toKey(value)));
    return rescale();
  }) as BandScale['domain'];
  scale.range = ((next?: Iterable<Numeric>) => {
    if (!next) return [...range];
    const [from, to] = next;
    range = [Number(from), Number(to)];
    return rescale();
  }) as BandScale['range'];
  scale.bandwidth = () => bandwidth;
  scale.copy = () => createBand(isPoint).range(range).domain(domain);
  return rescale();
}
export const scaleBand = () => createBand(false);
export const scalePoint = () => createBand(true);
