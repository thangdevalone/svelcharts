// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Bar.tsx (the parts that need no React)

import type { Series } from 'd3-shape';
import omit from 'es-toolkit/compat/omit';
import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import { withEntryFillColor } from '../fill/fillDefinitions.js';
import type { ReactElement } from '../platform.js';
import type { Props as RectangleProps } from '../shape/Rectangle.js';
import type { ChartData } from '../state/chartDataSlice.js';
import type { BaseAxisWithScale } from '../state/selectors/axisSelectors.js';
import type { BarSettings } from '../state/types/BarSettings.js';
import { minPointSizeCallback } from '../util/BarUtils.js';
import {
  type BarPositionPosition,
  getBaseValueOfBar,
  getCateCoordinateOfBar,
  getValueByDataKey,
  truncateByDomain,
} from '../util/ChartUtils.js';
import { interpolate, isNan, mathSign } from '../util/DataUtils.js';
import type {
  CartesianLayout,
  CartesianViewBoxRequired,
  ChartOffsetInternal,
  Coordinate,
  DataKey,
  TickItem,
} from '../util/types.js';

type BarRectangleType = {
  x: number | null;
  y: number | null;
  width: number;
  height: number;
};

/**
 * @public
 */
export interface BarRectangleItem extends Omit<RectangleProps, 'fill'> {
  /**
   * The color of the entry. A fill object in the props paints the entry with its definition.
   */
  fill?: string;
  value: number | [number, number];
  /** the coordinate of background rectangle */
  background?: BarRectangleType;
  tooltipPosition: Coordinate;
  readonly payload?: any;
  parentViewBox: CartesianViewBoxRequired;
  // These are inherited from RectangleProps, but we need to redefine them here and make non-nullable
  x: number;
  y: number;
  width: number;
  height: number;
  /**
   * Chart range coordinate of the baseValue of the first bar in a stack.
   */
  stackedBarStart: number;
  /**
   * Stable pre-filter index within the currently displayed data slice.
   * Used for matching with activeIndex from tooltip and for BarStack clip-path indexing.
   */
  originalDataIndex: number;
}

const defaultMinPointSize: number = 0;

export function computeBarRectangles({
  layout,
  barSettings: { dataKey, minPointSize: minPointSizeProp, hasCustomShape },
  pos,
  bandSize,
  xAxis,
  yAxis,
  xAxisTicks,
  yAxisTicks,
  stackedData,
  stackedMinPointSizeShift,
  displayedData,
  offset,
  cells,
  parentViewBox,
  dataStartIndex,
}: {
  layout: 'horizontal' | 'vertical';
  barSettings: BarSettings;
  pos: BarPositionPosition;
  bandSize: number;
  xAxis: BaseAxisWithScale;
  yAxis: BaseAxisWithScale;
  xAxisTicks: TickItem[];
  yAxisTicks: TickItem[];
  stackedData: Series<Record<number, number>, DataKey<any>> | undefined;
  /**
   * How far the segments before this one in the same stack were pushed out by their own
   * `minPointSize` inflation, indexed by data index. This segment's whole rectangle gets
   * translated by the same amount so it stays attached to its stack neighbor instead of
   * overlapping it. See {@link selectStackedMinPointSizeShift}.
   */
  stackedMinPointSizeShift: ReadonlyArray<number> | undefined;
  offset: ChartOffsetInternal;
  displayedData: ChartData;
  cells: ReadonlyArray<ReactElement> | undefined;
  parentViewBox: CartesianViewBoxRequired;
  dataStartIndex: number;
}): ReadonlyArray<BarRectangleItem> | undefined {
  const numericAxis = layout === 'horizontal' ? yAxis : xAxis;
  // @ts-expect-error this assumes that the domain is always numeric, but doesn't check for it
  const stackedDomain: ReadonlyArray<number> = stackedData ? numericAxis.scale.domain() : null;
  const baseValue = getBaseValueOfBar({ numericAxis });
  const stackedBarStart: number | undefined = numericAxis.scale.map(baseValue);

  return displayedData
    .map((entry: unknown, index): BarRectangleItem | null => {
      let value, x: number | null, y, width, height, background: BarRectangleType;

      if (stackedData) {
        // Use dataStartIndex to access the correct element in the full stackedData array
        const untruncatedValue = stackedData[index + dataStartIndex];
        if (untruncatedValue == null) {
          return null;
        }
        value = truncateByDomain(untruncatedValue, stackedDomain);
      } else {
        value = getValueByDataKey(entry, dataKey);

        if (!Array.isArray(value)) {
          value = [baseValue, value];
        }
      }

      const minPointSize = minPointSizeCallback(minPointSizeProp, defaultMinPointSize)(value[1], index);

      if (layout === 'horizontal') {
        const baseValueScale = yAxis.scale.map(value[0]);
        const currentValueScale = yAxis.scale.map(value[1]);
        if (baseValueScale == null || currentValueScale == null) {
          return null;
        }
        x = getCateCoordinateOfBar({
          axis: xAxis,
          ticks: xAxisTicks,
          bandSize,
          offset: pos.offset,
          entry,
          index,
        });
        y = currentValueScale ?? baseValueScale ?? undefined;
        width = pos.size;
        const computedHeight = baseValueScale - currentValueScale;
        height = isNan(computedHeight) ? 0 : computedHeight;
        background = { x, y: offset.top, width, height: offset.height };

        if (stackedData && y != null) {
          y -= stackedMinPointSizeShift?.[index + dataStartIndex] ?? 0;
        }

        if (Math.abs(minPointSize) > 0 && Math.abs(height) < Math.abs(minPointSize)) {
          const delta = mathSign(height || minPointSize) * (Math.abs(minPointSize) - Math.abs(height));

          y -= delta;
          height += delta;
        }
      } else {
        const baseValueScale = xAxis.scale.map(value[0]);
        const currentValueScale = xAxis.scale.map(value[1]);
        if (baseValueScale == null || currentValueScale == null) {
          return null;
        }
        x = baseValueScale;
        y = getCateCoordinateOfBar({
          axis: yAxis,
          ticks: yAxisTicks,
          bandSize,
          offset: pos.offset,
          entry,
          index,
        });
        width = currentValueScale - baseValueScale;
        height = pos.size;
        background = { x: offset.left, y, width: offset.width, height };

        if (stackedData) {
          x += stackedMinPointSizeShift?.[index + dataStartIndex] ?? 0;
        }

        if (Math.abs(minPointSize) > 0 && Math.abs(width) < Math.abs(minPointSize)) {
          const delta = mathSign(width || minPointSize) * (Math.abs(minPointSize) - Math.abs(width));
          width += delta;
        }
      }

      /*
       * Filter out 0-dimension rectangles early to avoid creating unnecessary component trees.
       * BarStack clip-paths use originalDataIndex, so sparse filtered arrays remain index-stable.
       * Bars with a custom shape are not filtered out: the custom renderer may still draw something
       * visible at zero-dimension positions (e.g. horizontal lines in a BoxPlot).
       */
      if (
        x == null ||
        y == null ||
        width == null ||
        height == null ||
        (!hasCustomShape && (width === 0 || height === 0))
      ) {
        return null;
      }

      /*
       * `id` from a data entry is never spread on rendered elements to avoid duplicate DOM ids.
       * The raw entry, id included, stays available through `payload`.
       */
      const entryWithoutId = entry != null && typeof entry === 'object' ? omit(entry, ['id']) : entry;
      const barRectangleItem: BarRectangleItem = {
        // @ts-expect-error spread of unknown type
        ...entryWithoutId,
        stackedBarStart,
        x,
        y,
        width,
        height,
        value: stackedData ? value : value[1],
        payload: entry,
        background,
        tooltipPosition: { x: x + width / 2, y: y + height / 2 },
        parentViewBox,
        originalDataIndex: index,
        ...(cells && cells[index] && cells[index].props),
      } satisfies BarRectangleItem;

      return withEntryFillColor(barRectangleItem, entry);
    })
    .filter((item) => item != null);
}

export const defaultBarAnimateItems: AnimationInterpolateFn<BarRectangleItem, CartesianLayout> = (
  items,
  animationElapsedTime,
  layout,
) => {
  if (items == null) return [];
  if (animationElapsedTime === 1) {
    return items.flatMap((item) => (item.status === 'removed' ? [] : [item.next]));
  }
  return items.flatMap((item) => {
    if (item.status === 'removed') {
      // animate removed items to 0 height/width respective of layout
      if (layout === 'horizontal') {
        return [
          {
            ...item.prev,
            height: interpolate(item.prev.height, 0, animationElapsedTime),
            y: interpolate(item.prev.y, item.prev.y + item.prev.height, animationElapsedTime),
          },
        ];
      }
      return [{ ...item.prev, width: interpolate(item.prev.width, 0, animationElapsedTime) }];
    }
    if (item.status === 'matched') {
      return [
        {
          ...item.next,
          x: interpolate(item.prev.x, item.next.x, animationElapsedTime),
          y: interpolate(item.prev.y, item.next.y, animationElapsedTime),
          width: interpolate(item.prev.width, item.next.width, animationElapsedTime),
          height: interpolate(item.prev.height, item.next.height, animationElapsedTime),
        },
      ];
    }
    // added
    const { next } = item;
    if (layout === 'horizontal') {
      return [
        {
          ...next,
          height: interpolate(0, next.height, animationElapsedTime),
          y: interpolate(next.stackedBarStart, next.y, animationElapsedTime),
        },
      ];
    }
    return [
      {
        ...next,
        width: interpolate(0, next.width, animationElapsedTime),
        x: interpolate(next.stackedBarStart, next.x, animationElapsedTime),
      },
    ];
  });
};
