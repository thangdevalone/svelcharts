// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Scatter.tsx (the parts that need no React)

import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import { withEntryFillColor } from '../fill/fillDefinitions.js';
import type { ReactElement } from '../platform.js';
import { type BaseAxisWithScale, type ZAxisWithScale, implicitZAxis } from '../state/selectors/axisSelectors.js';
import { getDataKeyOnAxis } from '../state/selectors/effectiveDataKeySelectors.js';
import type { TooltipPayload, TooltipPayloadEntry } from '../state/tooltipSlice.js';
import type { ScatterSettings } from '../state/types/ScatterSettings.js';
import { type UnthemedColors, hasOwnColors } from '../theme/dataEntryStyles.js';
import { getCateCoordinateOfLine, getValueByDataKey } from '../util/ChartUtils.js';
import { interpolate, isNan, isNullish } from '../util/DataUtils.js';
import type { CartesianLayout, Coordinate, LayoutType, TickItem } from '../util/types.js';

/**
 * @public
 */
export interface ScatterPointNode {
  x?: number | string;
  y?: number | string;
  z?: number | string;
}

/**
 * Scatter coordinates are nullable because sometimes the point value is out of the domain,
 * and we can't compute a valid coordinate for it.
 *
 * Scatter -> Symbol ignores points with null cx or cy so those won't render if using the default shapes.
 * However: the points are exposed via various props and can be used in custom shapes so we keep them around.
 * @public
 */
export interface ScatterPointItem {
  /**
   * The x coordinate of the point center in pixels.
   */
  cx: number | undefined;
  /**
   * The y coordinate of the point center in pixels.
   */
  cy: number | undefined;
  /**
   * The x coordinate (in pixels) of the top-left corner of the rectangle that wraps the point.
   */
  x: number | undefined;
  /**
   * The y coordinate (in pixels) of the top-left corner of the rectangle that wraps the point.
   */
  y: number | undefined;
  /**
   * ScatterPointItem size is an abstract number that is used to calculate the radius of the point.
   * It's not the radius itself, but rather a value that is used to calculate the radius.
   * Interacts with the zAxis range.
   */
  size: number;
  /**
   * Width of the point in pixels.
   */
  width: number;
  /**
   * Height of the point in pixels.
   */
  height: number;
  node: ScatterPointNode;
  payload?: any;
  tooltipPayload?: TooltipPayload;
  tooltipPosition: Coordinate;
}

/**
 * Resolves the color a scatter point actually renders with, mirroring the render order in ScatterSymbols:
 * data entry props win over the series props (theme already merged into those).
 * Cell is deprecated and intentionally not part of this; its colors never reach the tooltip.
 * Fill wins over stroke, same as Pie and Funnel entry colors.
 * https://github.com/recharts/recharts/issues/7976
 */
export function getScatterEntryColor(
  entry: unknown,
  seriesFill: string | undefined,
  seriesStroke: string | undefined,
  unthemedColors: UnthemedColors | undefined,
): string | undefined {
  /*
   * When the entry defines its own colors, the theme is suppressed for that entry at render time,
   * and the explicit Scatter props fill in the rest (see getEntryStyleOverrides).
   * Mirror that here so the tooltip color matches the rendered symbol.
   */
  const seriesFillFallback = hasOwnColors(entry) && unthemedColors != null ? unthemedColors.fill : seriesFill;
  const seriesStrokeFallback = hasOwnColors(entry) && unthemedColors != null ? unthemedColors.stroke : seriesStroke;
  const fill =
    entry != null && typeof entry === 'object' && 'fill' in entry && typeof entry.fill === 'string'
      ? entry.fill
      : undefined;
  const stroke =
    entry != null && typeof entry === 'object' && 'stroke' in entry && typeof entry.stroke === 'string'
      ? entry.stroke
      : undefined;
  return fill ?? seriesFillFallback ?? stroke ?? seriesStrokeFallback;
}

export function computeScatterPoints({
  displayedData,
  xAxis,
  yAxis,
  zAxis,
  scatterSettings,
  xAxisTicks,
  yAxisTicks,
  cells,
  layout,
  seriesFill,
  seriesStroke,
  unthemedColors,
}: {
  displayedData: ReadonlyArray<unknown>;
  xAxis: BaseAxisWithScale;
  yAxis: BaseAxisWithScale;
  zAxis: ZAxisWithScale | undefined;
  scatterSettings: ScatterSettings;
  xAxisTicks: ReadonlyArray<TickItem> | undefined;
  yAxisTicks: ReadonlyArray<TickItem> | undefined;
  cells: ReadonlyArray<ReactElement> | undefined;
  layout: LayoutType | undefined;
  seriesFill: string | undefined;
  seriesStroke: string | undefined;
  unthemedColors: UnthemedColors | undefined;
}): ReadonlyArray<ScatterPointItem> {
  /*
   * Scatter reads from two axes so it has two dataKeys.
   * On the value axis, the Scatter dataKey wins and the axis is the fallback - same as all other graphical items.
   * On the other axis, the axis dataKey wins.
   */
  const xAxisDataKey = getDataKeyOnAxis(scatterSettings.dataKey, xAxis.dataKey, layout, 'xAxis');
  const yAxisDataKey = getDataKeyOnAxis(scatterSettings.dataKey, yAxis.dataKey, layout, 'yAxis');
  const zAxisDataKey = zAxis && zAxis.dataKey;
  const defaultRangeZ = zAxis ? zAxis.range : implicitZAxis.range;
  const defaultZ = defaultRangeZ && defaultRangeZ[0];
  const xBandSize = xAxis.scale.bandwidth ? xAxis.scale.bandwidth() : 0;
  const yBandSize = yAxis.scale.bandwidth ? yAxis.scale.bandwidth() : 0;
  return displayedData.map((entry: unknown, index): ScatterPointItem => {
    const x: unknown = getValueByDataKey(entry, xAxisDataKey);
    const y: unknown = getValueByDataKey(entry, yAxisDataKey);
    const rawZ: unknown = getValueByDataKey(entry, zAxisDataKey);
    const z: unknown = isNullish(rawZ) || isNan(rawZ) ? '-' : rawZ;

    const pointColor = getScatterEntryColor(entry, seriesFill, seriesStroke, unthemedColors);
    const tooltipPayload: Array<TooltipPayloadEntry> = [
      {
        name: isNullish(xAxis.dataKey) ? scatterSettings.name : xAxis.name || String(xAxisDataKey),
        unit: xAxis.unit || '',
        // @ts-expect-error getValueByDataKey does not validate the output type
        value: x,
        payload: entry,
        dataKey: xAxisDataKey,
        type: scatterSettings.tooltipType,
        graphicalItemId: scatterSettings.id,
        color: pointColor,
        fill: pointColor,
      },
      {
        name: isNullish(yAxis.dataKey) ? scatterSettings.name : yAxis.name || String(yAxisDataKey),
        unit: yAxis.unit || '',
        // @ts-expect-error getValueByDataKey does not validate the output type
        value: y,
        payload: entry,
        dataKey: yAxisDataKey,
        type: scatterSettings.tooltipType,
        graphicalItemId: scatterSettings.id,
        color: pointColor,
        fill: pointColor,
      },
    ];

    if (z !== '-' && zAxis != null) {
      tooltipPayload.push({
        // @ts-expect-error name prop should not have dataKey in it
        name: zAxis.name || zAxis.dataKey,
        unit: zAxis.unit || '',
        // @ts-expect-error getValueByDataKey does not validate the output type
        value: z,
        payload: entry,
        dataKey: zAxisDataKey,
        type: scatterSettings.tooltipType,
        graphicalItemId: scatterSettings.id,
        color: pointColor,
        fill: pointColor,
      });
    }

    const cx: number | null = getCateCoordinateOfLine({
      axis: xAxis,
      ticks: xAxisTicks,
      bandSize: xBandSize,
      entry,
      index,
      dataKey: xAxisDataKey,
    });
    const cy = getCateCoordinateOfLine({
      axis: yAxis,
      ticks: yAxisTicks,
      bandSize: yBandSize,
      entry,
      index,
      dataKey: yAxisDataKey,
    });
    const size = z !== '-' && zAxis != null ? zAxis.scale.map(z) : defaultZ;
    const radius = size == null ? 0 : Math.sqrt(Math.max(size, 0) / Math.PI);

    /*
     * `id` from a data entry is never spread on rendered elements to avoid duplicate DOM ids.
     * The raw entry, id included, stays available through `payload`.
     */
    const entryWithoutId: Record<string, unknown> = typeof entry === 'object' && entry !== null ? { ...entry } : {};
    delete entryWithoutId.id;
    return withEntryFillColor<ScatterPointItem>(
      {
        ...entryWithoutId,
        cx,
        cy,
        x: cx == null ? undefined : cx - radius,
        y: cy == null ? undefined : cy - radius,
        width: 2 * radius,
        height: 2 * radius,
        size,
        node: { x, y, z },
        tooltipPayload,
        tooltipPosition: { x: cx, y: cy },
        payload: entry,
        ...(cells && cells[index] && cells[index].props),
      },
      entry,
    );
  });
}

export const defaultScatterAnimateItems: AnimationInterpolateFn<ScatterPointItem, CartesianLayout> = (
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
          cx: item.next.cx == null ? undefined : interpolate(item.prev.cx, item.next.cx, animationElapsedTime),
          cy: item.next.cy == null ? undefined : interpolate(item.prev.cy, item.next.cy, animationElapsedTime),
          size: interpolate(item.prev.size, item.next.size, animationElapsedTime),
        },
      ];
    }
    // added
    return [{ ...item.next, size: interpolate(0, item.next.size, animationElapsedTime) }];
  });
};
