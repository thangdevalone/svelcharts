// The stacks of d3-shape (ISC, Mike Bostock) without the parts that charts do not use.
// tests/unit/path.spec.ts compares them.

import type { Series } from 'd3-shape';

type AnySeries = Series<any, any>;
/** Moves the series above each other, in place. The order is there for functions of d3, and is that of the series. */
export type StackOffset = (series: AnySeries[], order?: number[]) => void;

const sumAt = (series: AnySeries[], j: number) => series.reduce((sum, points) => sum + (points[j]![1] || 0), 0);
const startAt = (point: AnySeries[number], y: number) => {
  point[0] = y;
  point[1] += y;
};

export const stackOffsetNone: StackOffset = (series) => {
  for (let i = 1; i < series.length; i++) {
    series[i]!.forEach((point, j) => {
      const [from, to] = series[i - 1]![j]!;
      startAt(point, Number.isNaN(to) ? from : to);
    });
  }
};

export const stackOffsetExpand: StackOffset = (series) => {
  series[0]?.forEach((_, j) => {
    const sum = sumAt(series, j);
    if (sum) for (const points of series) points[j]![1] /= sum;
  });
  stackOffsetNone(series);
};

export const stackOffsetSilhouette: StackOffset = (series) => {
  series[0]?.map((_, j) => -sumAt(series, j) / 2).forEach((y, j) => startAt(series[0]![j]!, y));
  stackOffsetNone(series);
};

export const stackOffsetWiggle: StackOffset = (series) => {
  const [first] = series;
  if (!first?.length) return;
  let y = 0;
  for (let j = 1; j < first.length; j++) {
    let sum = 0;
    let weighted = 0;
    const changes: number[] = [];
    for (const points of series) {
      const value = points[j]![1] || 0;
      const change = value - (points[j - 1]![1] || 0);
      sum += value;
      // In the order of d3, so that not even the last digit differs.
      weighted += changes.reduce((shift, below) => shift + below, change / 2) * value;
      changes.push(change);
    }
    startAt(first[j - 1]!, y);
    if (sum) y -= weighted / sum;
  }
  startAt(first.at(-1)!, y);
  stackOffsetNone(series);
};

/** One list for each key, with a range for each entry of the data. */
export function stack(
  data: ReadonlyArray<any>,
  keys: ReadonlyArray<any>,
  read: (entry: any, key: any) => number,
  offset: StackOffset,
): AnySeries[] {
  const series = keys.map((key, index) =>
    Object.assign(
      data.map((entry) => Object.assign([0, read(entry, key)], { data: entry })),
      { key, index },
    ),
  ) as unknown as AnySeries[];
  offset(series);
  return series;
}
