// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Funnel.tsx (the parts that need no React)

import omit from 'es-toolkit/compat/omit';
import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import type { Props as TrapezoidProps } from '../shape/Trapezoid.js';
import type { GraphicalItemId } from '../state/graphicalItemsSlice.js';
import type { TooltipPayload } from '../state/tooltipSlice.js';
import { getValueByDataKey } from '../util/ChartUtils.js';
import { getPercentValue, interpolate } from '../util/DataUtils.js';
import type {
  CartesianLayout,
  CartesianViewBoxRequired,
  ChartOffsetInternal,
  Coordinate,
  DataKey,
  TooltipType,
  TrapezoidViewBox,
} from '../util/types.js';
import { maxOf } from '../util/extent.js';

/**
 * @public
 */
export type FunnelTrapezoidItem = Omit<TrapezoidProps, 'fill'> &
  TrapezoidViewBox & {
    /**
     * The color of the entry. A fill object in the props paints the entry with its definition.
     */
    fill?: string;
    value?: number | string;
    payload?: any;
    tooltipPosition: Coordinate;
    name: string;
    labelViewBox: TrapezoidViewBox;
    parentViewBox: CartesianViewBoxRequired;
    val: number | ReadonlyArray<number>;
    tooltipPayload: TooltipPayload;
  };

export interface Props {
  dataKey: DataKey<any>;
  nameKey: DataKey<any>;
  lastShapeType?: 'triangle' | 'rectangle';
}

type RealFunnelData = unknown;

/**
 * The color a trapezoid is rendered with: its fill, or its stroke when there is no fill.
 * Tooltip and Legend both report this so they always match the chart.
 */
export function getFunnelEntryColor(entry: unknown): string | undefined {
  if (entry != null && typeof entry === 'object') {
    if ('fill' in entry && typeof entry.fill === 'string') {
      return entry.fill;
    }
    if ('stroke' in entry && typeof entry.stroke === 'string') {
      return entry.stroke;
    }
  }
  return undefined;
}

const getRealWidthHeight = (customWidth: number | string | undefined, offset: ChartOffsetInternal) => {
  const { width, height, left, top } = offset;

  const realWidth: number = getPercentValue(customWidth, width, width);

  return {
    realWidth,
    realHeight: height,
    offsetX: left,
    offsetY: top,
  };
};

export function computeFunnelTrapezoids({
  dataKey,
  nameKey,
  displayedData,
  tooltipType,
  lastShapeType,
  reversed,
  offset,
  customWidth,
  graphicalItemId,
}: {
  dataKey: Props['dataKey'];
  nameKey: Props['nameKey'];
  offset: ChartOffsetInternal;
  displayedData: ReadonlyArray<RealFunnelData>;
  tooltipType?: TooltipType;
  lastShapeType?: Props['lastShapeType'];
  reversed?: boolean;
  customWidth: number | string | undefined;
  graphicalItemId: GraphicalItemId;
}): ReadonlyArray<FunnelTrapezoidItem> {
  const { realHeight, realWidth, offsetX, offsetY } = getRealWidthHeight(customWidth, offset);
  const values = displayedData.map((entry: unknown) => {
    const val = getValueByDataKey(entry, dataKey, 0);
    return typeof val === 'number' ? val : 0;
  });
  const maxValue = maxOf(values);
  const len = displayedData.length;
  const rowHeight = realHeight / len;
  const parentViewBox = { x: offset.left, y: offset.top, width: offset.width, height: offset.height };

  let trapezoids: ReadonlyArray<FunnelTrapezoidItem> = displayedData.map(
    (entry: unknown, i: number): FunnelTrapezoidItem => {
      // getValueByDataKey does not validate the output type
      const rawVal: number | ReadonlyArray<number> = getValueByDataKey(entry, dataKey, 0);
      const name: string = String(getValueByDataKey(entry, nameKey, i));
      let val = rawVal;
      let nextVal: number | ReadonlyArray<number> | undefined;

      if (i !== len - 1) {
        const nextDataValue = getValueByDataKey(displayedData[i + 1], dataKey, 0);
        if (typeof nextDataValue === 'number') {
          nextVal = nextDataValue;
        } else if (Array.isArray(nextDataValue)) {
          const [first, second] = nextDataValue;
          if (typeof first === 'number') {
            val = first;
          }
          if (typeof second === 'number') {
            nextVal = second;
          }
        } else if (nextDataValue === null) {
          nextVal = 0;
        }
      } else if (rawVal instanceof Array && rawVal.length === 2) {
        const [first, second] = rawVal;
        if (typeof first === 'number') {
          val = first;
        }
        if (typeof second === 'number') {
          nextVal = second;
        }
      } else if (lastShapeType === 'rectangle') {
        nextVal = val;
      } else {
        nextVal = 0;
      }

      // @ts-expect-error this is a problem if we have ranged values because `val` can be an array
      const x = maxValue === 0 ? offsetX : ((maxValue - val) * realWidth) / (2 * maxValue) + offsetX;
      const y = rowHeight * i + offsetY;
      // @ts-expect-error getValueByDataKey does not validate the output type
      const upperWidth = maxValue === 0 ? 0 : (val / maxValue) * realWidth;
      // @ts-expect-error nextVal could be an array
      const lowerWidth = maxValue === 0 ? 0 : (nextVal / maxValue) * realWidth;

      const trapezoidColor = getFunnelEntryColor(entry);
      const tooltipPayload: TooltipPayload = [
        {
          name,
          value: val,
          payload: entry,
          dataKey,
          type: tooltipType,
          graphicalItemId,
          ...(trapezoidColor != null ? { color: trapezoidColor, fill: trapezoidColor } : {}),
        },
      ];
      const tooltipPosition: Coordinate = {
        x: x + upperWidth / 2,
        y: y + rowHeight / 2,
      };

      const trapezoidViewBox: TrapezoidViewBox = {
        x,
        y,
        upperWidth,
        lowerWidth,
        width: Math.max(upperWidth, lowerWidth),
        height: rowHeight,
      };

      return {
        ...trapezoidViewBox,
        name,
        val,
        tooltipPayload,
        tooltipPosition,
        ...(entry != null && typeof entry === 'object' ? omit(entry, ['width']) : {}),
        payload: entry,
        parentViewBox,
        labelViewBox: trapezoidViewBox,
      };
    },
  );

  if (reversed) {
    trapezoids = trapezoids.map((entry: FunnelTrapezoidItem, index: number): FunnelTrapezoidItem => {
      const reversedViewBox: TrapezoidViewBox = {
        x: entry.x - (entry.lowerWidth - entry.upperWidth) / 2,
        y: entry.y - index * rowHeight + (len - 1 - index) * rowHeight,
        upperWidth: entry.lowerWidth,
        lowerWidth: entry.upperWidth,
        width: Math.max(entry.lowerWidth, entry.upperWidth),
        height: rowHeight,
      };

      return {
        ...entry,
        ...reversedViewBox,
        tooltipPosition: {
          ...entry.tooltipPosition,
          y: entry.y - index * rowHeight + (len - 1 - index) * rowHeight + rowHeight / 2,
        },
        labelViewBox: reversedViewBox,
      };
    });
  }

  return trapezoids;
}

export const defaultFunnelAnimateItems: AnimationInterpolateFn<FunnelTrapezoidItem, CartesianLayout> = (
  items,
  animationElapsedTime,
) => {
  if (items == null) return [];
  if (animationElapsedTime === 1) {
    return items.flatMap((item) => (item.status === 'removed' ? [] : [item.next]));
  }
  return items.flatMap((item) => {
    if (item.status === 'removed') return [];
    if (item.status === 'matched') {
      return [
        {
          ...item.next,
          x: interpolate(item.prev.x as number, item.next.x as number, animationElapsedTime),
          y: interpolate(item.prev.y as number, item.next.y as number, animationElapsedTime),
          upperWidth: interpolate(item.prev.upperWidth, item.next.upperWidth, animationElapsedTime),
          lowerWidth: interpolate(item.prev.lowerWidth, item.next.lowerWidth, animationElapsedTime),
          height: interpolate(item.prev.height as number, item.next.height as number, animationElapsedTime),
        },
      ];
    }
    // added
    const next: FunnelTrapezoidItem & TrapezoidViewBox = item.next;
    return [
      {
        ...next,
        x: interpolate(next.x + next.upperWidth / 2, next.x as number, animationElapsedTime),
        y: interpolate(next.y + next.height / 2, next.y as number, animationElapsedTime),
        upperWidth: interpolate(0, next.upperWidth, animationElapsedTime),
        lowerWidth: interpolate(0, next.lowerWidth, animationElapsedTime),
        height: interpolate(0, next.height as number, animationElapsedTime),
      },
    ];
  });
};
