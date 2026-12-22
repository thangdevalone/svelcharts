/**
 * Same results as `Math.min(...values)` and `Math.max(...values)`, including for NaN and for an empty list.
 * Those spread every value onto the call stack, which overflows at around 100 000 of them.
 */
export function minOf(values: ReadonlyArray<number>): number {
  let min = Infinity;
  for (const value of values) min = Math.min(min, value);
  return min;
}

export function maxOf(values: ReadonlyArray<number>): number {
  let max = -Infinity;
  for (const value of values) max = Math.max(max, value);
  return max;
}
