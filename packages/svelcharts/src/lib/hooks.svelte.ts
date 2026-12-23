// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/hooks.ts and src/context/chartLayoutContext.tsx
import type { InverseScaleFunction } from './core/hooks.js';
import type { AxisId } from './core/state/cartesianAxisSlice.js';
import { combineInverseScaleFunction } from './core/state/selectors/combiners/combineInverseScaleFunction.js';
import { createCategoricalInverse } from './core/util/scale/createCategoricalInverse.js';
import type { BandPosition } from './core/util/scale/RechartsScale.js';
import type {
  CartesianViewBoxRequired,
  CategoricalDomain,
  Coordinate,
  Margin,
  LayoutType,
  NumberDomain,
  TickItem,
} from './core/util/types.js';
import type { AxisPipeline, CartesianAxisKind } from './state/AxisPipeline.svelte.js';
import type { ChartTheme } from './theme/ChartTheme.js';
import { getChartInPlace, type ChartState } from './state/ChartState.svelte.js';

/**
 * A value that belongs to the chart around a component. Read `current` in the markup, a `$derived` or an `$effect`, and
 * it stays up to date.
 */
export interface Reading<T> {
  readonly current: T;
}
export type { InverseScaleFunction };
export type ScaleFunction = (value: unknown, options?: { position?: BandPosition }) => number | undefined;
export type AxisIdInput = AxisId | (() => AxisId);

function read<T>(hook: string, get: (chart: ChartState) => T): Reading<T> {
  let chart: ChartState;
  try {
    chart = getChartInPlace(hook);
  } catch {
    throw new Error(`${hook}() has to be called while a component inside a chart initialises.`);
  }
  return {
    get current() {
      return get(chart);
    },
  };
}

const readAxis =
  <T>(hook: string, kind: CartesianAxisKind, get: (axis: AxisPipeline) => T) =>
  (id: AxisIdInput = 0): Reading<T> =>
    read(hook, (chart) => get(chart.axis(kind, typeof id === 'function' ? id() : id)));

const scale = (axis: AxisPipeline): ScaleFunction | undefined => axis.scale?.map as ScaleFunction | undefined;
/** Converts a value of the axis to pixels. */
export const useXAxisScale = readAxis('useXAxisScale', 'xAxis', scale);
export const useYAxisScale = readAxis('useYAxisScale', 'yAxis', scale);

const inverse = (axis: AxisPipeline) => combineInverseScaleFunction(axis.configuredScale);
/** Converts pixels to a value of the axis. On a category axis, to the nearest category. */
export const useXAxisInverseScale = readAxis('useXAxisInverseScale', 'xAxis', inverse);
export const useYAxisInverseScale = readAxis('useYAxisInverseScale', 'yAxis', inverse);

const inverseData = (axis: AxisPipeline) => createCategoricalInverse(axis.configuredScale!, axis.sortedValues);
const orNothing =
  <T>(get: (axis: AxisPipeline) => T) =>
  (axis: AxisPipeline) =>
    axis.configuredScale ? get(axis) : undefined;
/** Converts pixels to the nearest value in the data. */
export const useXAxisInverseDataSnapScale = readAxis('useXAxisInverseDataSnapScale', 'xAxis', orNothing(inverseData));
export const useYAxisInverseDataSnapScale = readAxis('useYAxisInverseDataSnapScale', 'yAxis', orNothing(inverseData));

function inverseTicks({ shownTicks }: AxisPipeline): InverseScaleFunction | undefined {
  if (shownTicks.length === 0) return undefined;
  return (pixels) =>
    shownTicks.reduce((nearest, tick) =>
      Math.abs(tick.coordinate - pixels) < Math.abs(nearest.coordinate - pixels) ? tick : nearest,
    ).value;
}
/** Converts pixels to the value of the nearest tick. */
export const useXAxisInverseTickSnapScale = readAxis('useXAxisInverseTickSnapScale', 'xAxis', inverseTicks);
export const useYAxisInverseTickSnapScale = readAxis('useYAxisInverseTickSnapScale', 'yAxis', inverseTicks);

const ticks = (axis: AxisPipeline) => axis.shownTicks as readonly TickItem[];
/** The ticks that have a label. */
export const useXAxisTicks = readAxis('useXAxisTicks', 'xAxis', ticks);
export const useYAxisTicks = readAxis('useYAxisTicks', 'yAxis', ticks);

const domain = (axis: AxisPipeline) => axis.domain as NumberDomain | CategoricalDomain | undefined;
/** First and last value of a number axis, or all values of a category axis. */
export const useXAxisDomain = readAxis('useXAxisDomain', 'xAxis', domain);
export const useYAxisDomain = readAxis('useYAxisDomain', 'yAxis', domain);

export interface CartesianDataPoint {
  x: number | string;
  y: number | string;
}
/** Place of a data point in pixels, in the middle of its category. Pass a function to follow a point that changes. */
export const useCartesianScale = (
  point: CartesianDataPoint | (() => CartesianDataPoint),
  xAxisId: AxisId = 0,
  yAxisId: AxisId = 0,
): Reading<Coordinate | undefined> =>
  read('useCartesianScale', (chart) => {
    const { x, y } = typeof point === 'function' ? point() : point;
    const middle = { position: 'middle' } as const;
    const left = chart.axis('xAxis', xAxisId).scale?.map(x, middle);
    const top = chart.axis('yAxis', yAxisId).scale?.map(y, middle);
    return left == null || top == null ? undefined : { x: left, y: top };
  });

/** The part of the chart between the axes. */
export const usePlotArea = (): Reading<CartesianViewBoxRequired> => read('usePlotArea', (chart) => chart.plotArea);
/** Space between the edges of the chart and the plot area. */
export const useOffset = (): Reading<Margin> =>
  read('useOffset', ({ offset: { top, right, bottom, left } }) => ({ top, right, bottom, left }));
export const useMargin = (): Reading<Partial<Margin>> => read('useMargin', (chart) => chart.props.margin);
export const useChartWidth = (): Reading<number> => read('useChartWidth', (chart) => chart.width);
export const useChartHeight = (): Reading<number> => read('useChartHeight', (chart) => chart.height);
export const useChartLayout = (): Reading<LayoutType> => read('useChartLayout', (chart) => chart.props.layout);

/** The theme of the chart: its own, or the one from the `ThemeProvider` around it. */
export const useTheme = (): Reading<ChartTheme | undefined> => read('useTheme', (chart) => chart.theme);

export const useIsTooltipActive = (): Reading<boolean> => read('useIsTooltipActive', (chart) => chart.tooltip.isActive);
/** Value of the active point on the category axis. */
export const useActiveTooltipLabel = (): Reading<string | number | undefined> =>
  read('useActiveTooltipLabel', (chart) => (chart.tooltip.isActive ? chart.tooltip.label : undefined));
export const useActiveTooltipCoordinate = (): Reading<Coordinate | undefined> =>
  read('useActiveTooltipCoordinate', ({ tooltip: { isActive, coordinate } }) =>
    isActive && coordinate ? { x: coordinate.x, y: coordinate.y } : undefined,
  );
/** Data entries of the active point. */
export const useActiveTooltipDataPoints = <T = unknown>(): Reading<readonly T[]> =>
  read('useActiveTooltipDataPoints', (chart) => chart.tooltip.activeDataPoints as readonly T[]);
