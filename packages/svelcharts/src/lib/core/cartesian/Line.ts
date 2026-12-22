// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Line.tsx (the parts that need no React)

import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import type { AnimationItem } from '../animation/matchBy.js';
import type { ChartData } from '../state/chartDataSlice.js';
import type { BaseAxisWithScale } from '../state/selectors/axisSelectors.js';
import { getCateCoordinateOfLine, getValueByDataKey } from '../util/ChartUtils.js';
import { interpolate, isNullish } from '../util/DataUtils.js';
import type { CartesianLayout, DataKey, TickItem } from '../util/types.js';

/**
 * @public
 */
export interface LinePointItem {
  readonly value: number;
  readonly payload?: any;
  /**
   * Line coordinates can have gaps in them. We have `connectNulls` prop that allows to connect those gaps anyway.
   * What it means is that some points can have `null` x or y coordinates.
   */
  x: number | null;
  y: number | null;
}

/**
 * Compute the average x-shift between matched pairs (prev → next).
 * This tells us the overall direction and magnitude of the data movement.
 */
function averageShift(items: ReadonlyArray<AnimationItem<LinePointItem>>): number {
  let total = 0;
  let count = 0;
  for (const item of items) {
    if (item.status === 'matched' && item.prev.x != null && item.next.x != null) {
      total += item.next.x - item.prev.x;
      count++;
    }
  }
  return count > 0 ? total / count : 0;
}

export const defaultLineAnimateItems: AnimationInterpolateFn<LinePointItem, CartesianLayout> = (
  items,
  animationElapsedTime,
) => {
  if (items == null) {
    // First render: return empty, stroke-dasharray handles the reveal
    return [];
  }
  // At animationElapsedTime=1 return only the non-removed items
  if (animationElapsedTime === 1) return items.flatMap((item) => (item.status === 'removed' ? [] : [item.next]));

  const shift = averageShift(items);

  const result: LinePointItem[] = [];

  for (const item of items) {
    if (item.status === 'matched') {
      result.push({
        ...item.next,
        x: interpolate(item.prev.x, item.next.x, animationElapsedTime),
        y: interpolate(item.prev.y, item.next.y, animationElapsedTime),
      });
    } else if (item.status === 'added') {
      if (item.next.x != null) {
        // Extrapolate entry position: the point starts where it "would have been"
        const entryX = item.next.x - shift;
        result.push({
          ...item.next,
          x: interpolate(entryX, item.next.x, animationElapsedTime),
          y: item.next.y,
        });
      } else {
        result.push(item.next);
      }
    } else if (item.status === 'removed') {
      if (item.prev.x != null) {
        const exitX = item.prev.x + shift;
        result.push({
          ...item.prev,
          x: interpolate(item.prev.x, exitX, animationElapsedTime),
          y: item.prev.y,
        });
      }
      // else: removed items are simply dropped
    }
  }

  return result;
};

export interface Props {
  dataKey?: DataKey<any>;
}

export function computeLinePoints({
  layout,
  xAxis,
  yAxis,
  xAxisTicks,
  yAxisTicks,
  dataKey,
  bandSize,
  displayedData,
}: {
  layout: CartesianLayout;
  xAxis: BaseAxisWithScale;
  yAxis: BaseAxisWithScale;
  xAxisTicks: TickItem[];
  yAxisTicks: TickItem[];
  dataKey: Props['dataKey'];
  bandSize: number;
  displayedData: ChartData;
}): ReadonlyArray<LinePointItem> {
  return displayedData
    .map((entry, index): LinePointItem | null => {
      // getValueByDataKey does not validate the output type
      const value: number = getValueByDataKey(entry, dataKey);

      if (layout === 'horizontal') {
        const x = getCateCoordinateOfLine({ axis: xAxis, ticks: xAxisTicks, bandSize, entry, index });
        const y = isNullish(value) ? null : yAxis.scale.map(value);
        return {
          x,
          y: y ?? null,
          value,
          payload: entry,
        };
      }

      const x = isNullish(value) ? null : xAxis.scale.map(value);
      const y = getCateCoordinateOfLine({ axis: yAxis, ticks: yAxisTicks, bandSize, entry, index });
      return {
        x: x ?? null,
        y,
        value,
        payload: entry,
      };
    })
    .filter((item) => item != null);
}
