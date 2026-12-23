/** The five numbers of a box plot. */
export interface BoxStats {
  /** End of the lower whisker. */
  min: number;
  /** A quarter of the values is below. */
  q1: number;
  median: number;
  /** A quarter of the values is above. */
  q3: number;
  /** End of the upper whisker. */
  max: number;
  /** Values beyond the whiskers. */
  outliers?: ReadonlyArray<number>;
}

/** Between two values it goes along a straight line, as NumPy, R and Excel (`QUARTILE.INC`) do. */
function quantile(sorted: ArrayLike<number>, share: number): number {
  const position = (sorted.length - 1) * share;
  const below = Math.floor(position);
  const start = sorted[below]!;
  return start + ((sorted[below + 1] ?? start) - start) * (position - below);
}

/**
 * Summarises values for a box plot. A whisker ends at the last value that is no further from the box than `whiskers`
 * times its length, 1.5 by default as John Tukey proposed. What is beyond is an outlier. With `Infinity`, there are none.
 */
export function getBoxStats(values: Iterable<unknown>, whiskers = 1.5): BoxStats | undefined {
  const numbers: number[] = [];
  for (const value of values) if (typeof value === 'number' && Number.isFinite(value)) numbers.push(value);
  if (numbers.length === 0) return undefined;
  const sorted = Float64Array.from(numbers).sort();
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const reach = whiskers === Infinity ? Infinity : (q3 - q1) * whiskers;
  let first = 0;
  let last = sorted.length - 1;
  while (sorted[first]! < q1 - reach) first++;
  while (sorted[last]! > q3 + reach) last--;
  return {
    // A quartile can lie between two values, and the one next to it can be an outlier. The whisker never ends in the box.
    min: Math.min(sorted[first]!, q1),
    q1,
    median: quantile(sorted, 0.5),
    q3,
    max: Math.max(sorted[last]!, q3),
    outliers: [...sorted.subarray(0, first), ...sorted.subarray(last + 1)],
  };
}

const isStats = (value: object): value is BoxStats =>
  ['min', 'q1', 'median', 'q3', 'max'].every((key) => Number.isFinite((value as Record<string, unknown>)[key]));

const cache = new WeakMap<object, { whiskers: number; stats: BoxStats | undefined }>();

/** Values of a data entry, or numbers that are known already. The same array is summarised once. */
export function readBoxStats(value: unknown, whiskers: number): BoxStats | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  if (!(Symbol.iterator in value)) return isStats(value) ? value : undefined;
  let known = cache.get(value);
  if (known?.whiskers !== whiskers) {
    known = { whiskers, stats: getBoxStats(value as Iterable<unknown>, whiskers) };
    cache.set(value, known);
  }
  return known.stats;
}
