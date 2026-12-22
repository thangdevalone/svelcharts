// Ported from Recharts 3.11.3 (MIT), commit c4491f1. In Recharts these are the unnamed bodies of selectors in
// src/state/selectors/selectChartOffsetInternal.ts and src/state/selectors/axisSelectors.ts.

import type { ChartOffsetInternal, LayoutType, Margin, Size } from '../../../util/types.js';
import { appendOffsetOfLegend } from '../../../util/ChartUtils.js';
import { getPercentValue } from '../../../util/DataUtils.js';
import { isWellBehavedNumber } from '../../../util/isWellBehavedNumber.js';
import type { AxisId, XAxisSettings, YAxisSettings } from '../../cartesianAxisSlice.js';
import type { AppliedChartData } from '../../chartDataSlice.js';
import type { LegendSettings } from '../../legendSlice.js';
import {
  combineXAxisPositionStartingPoint,
  combineYAxisPositionStartingPoint,
  compareIds,
  getXAxisSize,
  getYAxisSize,
  onlyAllowNumbers,
  type AxisDirection,
  type AxisRange,
} from '../axisSelectors.js';

const DEFAULT_X_AXIS_HEIGHT = 30;
const DEFAULT_Y_AXIS_WIDTH = 60;

const sumOfWidths = (yAxes: ReadonlyArray<YAxisSettings>, orientation: string) =>
  yAxes
    .filter((axis) => axis.orientation === orientation && !axis.mirror && !axis.hide)
    .reduce((sum, axis) => sum + (typeof axis.width === 'number' ? axis.width : DEFAULT_Y_AXIS_WIDTH), 0);

const sumOfHeights = (xAxes: ReadonlyArray<XAxisSettings>, orientation: string) =>
  xAxes
    .filter((axis) => axis.orientation === orientation && !axis.mirror && !axis.hide)
    .reduce((sum, axis) => sum + (typeof axis.height === 'number' ? axis.height : DEFAULT_X_AXIS_HEIGHT), 0);

export function combineChartOffsetInternal(
  chartWidth: number,
  chartHeight: number,
  margin: Partial<Margin>,
  brushHeight: number,
  xAxes: ReadonlyArray<XAxisSettings>,
  yAxes: ReadonlyArray<YAxisSettings>,
  legendSettings: LegendSettings,
  legendSize: Size,
): ChartOffsetInternal {
  let offset = {
    top: (margin.top || 0) + sumOfHeights(xAxes, 'top'),
    bottom: (margin.bottom || 0) + sumOfHeights(xAxes, 'bottom'),
    left: (margin.left || 0) + sumOfWidths(yAxes, 'left'),
    right: (margin.right || 0) + sumOfWidths(yAxes, 'right'),
  };
  const brushBottom = offset.bottom;
  offset.bottom += brushHeight;
  offset = appendOffsetOfLegend(offset, legendSettings, legendSize) as typeof offset;
  return {
    brushBottom,
    ...offset,
    width: Math.max(chartWidth - offset.left - offset.right, 0),
    height: Math.max(chartHeight - offset.top - offset.bottom, 0),
  };
}

export function combineSmallestDistanceBetweenValues(applied: AppliedChartData, axisType: string): number | undefined {
  if (axisType !== 'number') return undefined;
  const values = Array.from(onlyAllowNumbers(applied.map((entry) => entry.value))).sort((a, b) => a - b);
  const first = values[0];
  const last = values[values.length - 1];
  if (first == null || last == null || last === first) return Infinity;
  let smallest = Infinity;
  for (let i = 1; i < values.length; i++) smallest = Math.min(smallest, values[i]! - values[i - 1]!);
  return smallest / (last - first);
}

export function combineCalculatedPadding(
  smallestDistanceInPercent: number | undefined,
  layout: LayoutType,
  barCategoryGap: number | string,
  offset: ChartOffsetInternal,
  padding: string,
): number {
  if (!isWellBehavedNumber(smallestDistanceInPercent)) return 0;
  const rangeWidth = layout === 'vertical' ? offset.height : offset.width;
  const halfBand = (smallestDistanceInPercent * rangeWidth) / 2;
  if (padding === 'gap') return halfBand;
  if (padding === 'no-gap') {
    const gap = getPercentValue(barCategoryGap, smallestDistanceInPercent * rangeWidth);
    return halfBand - gap - ((halfBand - gap) / rangeWidth) * gap;
  }
  return 0;
}

export function combineXAxisRange(offset: ChartOffsetInternal, padding: XAxisSettings['padding'], calculated: number) {
  const { left = 0, right = 0 } = typeof padding === 'string' ? {} : padding;
  return [offset.left + left + calculated, offset.left + offset.width - right - calculated] as AxisRange;
}

export function combineYAxisRange(
  offset: ChartOffsetInternal,
  layout: LayoutType,
  padding: YAxisSettings['padding'],
  calculated: number,
): AxisRange {
  const { top = 0, bottom = 0 } = typeof padding === 'string' ? {} : padding;
  const start = offset.top + top + calculated;
  const end = offset.top + offset.height - bottom - calculated;
  return layout === 'horizontal' ? [end, start] : [start, end];
}

export function combineXAxisPosition(
  offset: ChartOffsetInternal,
  chartHeight: number,
  axes: ReadonlyArray<XAxisSettings>,
  axis: XAxisSettings,
) {
  const { orientation, mirror } = axis;
  const needSpace = (orientation === 'top' && !mirror) || (orientation === 'bottom' && mirror);
  let position = combineXAxisPositionStartingPoint(offset, orientation, chartHeight);
  const steps = new Map<AxisId, number>();
  for (const other of axes.filter((a) => a.orientation === orientation && a.mirror === mirror).sort(compareIds)) {
    const { height } = getXAxisSize(offset, other);
    steps.set(other.id, position - Number(needSpace) * height);
    position += (needSpace ? -1 : 1) * height;
  }
  return { x: offset.left, y: steps.get(axis.id) ?? 0 };
}

export function combineYAxisPosition(
  offset: ChartOffsetInternal,
  chartWidth: number,
  axes: ReadonlyArray<YAxisSettings>,
  axis: YAxisSettings,
) {
  const { orientation, mirror } = axis;
  const needSpace = (orientation === 'left' && !mirror) || (orientation === 'right' && mirror);
  let position = combineYAxisPositionStartingPoint(offset, orientation, chartWidth);
  const steps = new Map<AxisId, number>();
  for (const other of axes.filter((a) => a.orientation === orientation && a.mirror === mirror).sort(compareIds)) {
    const { width } = getYAxisSize(offset, other);
    steps.set(other.id, position - Number(needSpace) * width);
    position += (needSpace ? -1 : 1) * width;
  }
  return { x: steps.get(axis.id) ?? 0, y: offset.top };
}

export function combineChartDirection(
  layout: LayoutType,
  xAxes: ReadonlyArray<XAxisSettings>,
  yAxes: ReadonlyArray<YAxisSettings>,
): AxisDirection {
  if (layout === 'horizontal') return xAxes.some((axis) => axis.reversed) ? 'right-to-left' : 'left-to-right';
  if (layout === 'vertical') return yAxes.some((axis) => axis.reversed) ? 'bottom-to-top' : 'top-to-bottom';
  return 'left-to-right';
}
