// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/barSelectors.ts and barStackSelectors.ts
import { computeBarRectangles, type BarRectangleItem } from '../core/cartesian/Bar.js';
import { combineStackedMinPointSizeShift } from '../core/state/selectors/barSelectors.js';
import { expandRectangle, type BarStackItem } from '../core/state/selectors/barStackSelectors.js';
import { combineAllBarPositions } from '../core/state/selectors/combiners/combineAllBarPositions.js';
import { combineBarPosition } from '../core/state/selectors/combiners/combineBarPosition.js';
import { combineBarSizeList } from '../core/state/selectors/combiners/combineBarSizeList.js';
import { combineStackedData } from '../core/state/selectors/combiners/combineStackedData.js';
import type { ChartData } from '../core/state/chartDataSlice.js';
import type { RectRadius } from '../core/shape/Rectangle.js';
import type { BarSettings } from '../core/state/types/BarSettings.js';
import { getValueByDataKey } from '../core/util/ChartUtils.js';
import type { TickItem } from '../core/util/types.js';
import type { ChartState } from './ChartState.svelte.js';

export const isBar = (item: object): item is BarSettings => (item as BarSettings).type === 'bar';

/** Bars share the space at each category, so the place of one depends on all the others. */
export function getBarRectangles(
  chart: ChartState,
  bar: BarSettings,
  /** What to draw: the data of the bars, with the attributes of their cells. */
  displayedData: ChartData,
): readonly BarRectangleItem[] | undefined {
  const { layout, offset, plotArea, props } = chart;
  const isHorizontal = layout === 'horizontal';
  const x = chart.axis('xAxis', bar.xAxisId);
  const y = chart.axis('yAxis', bar.yAxisId);
  const bandSize = chart.bandSize(x, y);
  if (!x.withScale || !y.withScale || !x.itemTicks || !y.itemTicks || bandSize == null) return undefined;

  const neighbours = chart.itemSettings
    .filter(isBar)
    .filter((other) => !other.hide && (isHorizontal ? other.xAxisId === bar.xAxisId : other.yAxisId === bar.yAxisId));
  const position = combineBarPosition(
    combineAllBarPositions(
      combineBarSizeList(neighbours, props.barSize, isHorizontal ? offset.width : offset.height),
      props.maxBarSize,
      props.barGap,
      props.barCategoryGap,
      chart.bandSize(x, y, true) ?? bar.maxBarSize ?? props.maxBarSize ?? 0,
      bandSize,
      bar.maxBarSize,
    ),
    bar,
  );
  if (!position) return undefined;

  const { stackGroups } = isHorizontal ? y : x;
  return computeBarRectangles({
    layout,
    barSettings: bar,
    pos: position,
    parentViewBox: plotArea,
    bandSize,
    xAxis: x.withScale,
    yAxis: y.withScale,
    xAxisTicks: x.itemTicks as TickItem[],
    yAxisTicks: y.itemTicks as TickItem[],
    stackedData: combineStackedData(stackGroups, bar) as never,
    stackedMinPointSizeShift: combineStackedMinPointSizeShift(stackGroups, bar, layout, x.withScale, y.withScale),
    displayedData,
    offset,
    cells: undefined,
    dataStartIndex: chart.chartData.dataStartIndex,
  });
}

/** The outline of each stack: one rectangle around all of its bars, by data index. */
export function getStackRectangles(chart: ChartState, stackId: string): readonly (BarStackItem | undefined)[] {
  const rectangles: (BarStackItem | undefined)[] = [];
  for (const item of chart.items) {
    const settings = item.settings as object;
    if (!isBar(settings) || settings.stackId !== stackId || settings.hide) continue;
    for (const bar of (item.geometry as readonly BarRectangleItem[] | undefined) ?? []) {
      rectangles[bar.originalDataIndex] = expandRectangle(rectangles[bar.originalDataIndex], bar);
    }
  }
  return rectangles;
}

/**
 * The corners of bars whose end is round: the end, not the foot, of the bars that nothing continues. Where values are
 * pairs, both ends. By data index.
 */
export function getRoundEnds(
  chart: ChartState,
  { stackId, dataKey }: BarSettings,
  bars: readonly BarRectangleItem[],
  radius: number,
): ReadonlyMap<number, RectRadius> {
  const isHorizontal = chart.layout === 'horizontal';
  const stacks = stackId === undefined ? undefined : getStackRectangles(chart, stackId);
  const isEdge = (a: number, b: number) => Math.abs(a - b) < 0.01;
  // The corners begin where the value ends, whether that is above or below: a size can be negative.
  const end: RectRadius = isHorizontal ? [radius, radius, 0, 0] : [0, radius, radius, 0];
  const entries = bars.flatMap(({ x, y, width, payload, originalDataIndex }): [number, RectRadius][] => {
    if (!stacks) return [[originalDataIndex, Array.isArray(getValueByDataKey(payload, dataKey)) ? radius : end]];
    const stack = stacks[originalDataIndex];
    if (!stack) return [];
    const at = isHorizontal ? y : x + width;
    const [from, to] = isHorizontal ? [stack.y, stack.y + stack.height] : [stack.x, stack.x + stack.width];
    return isEdge(at, from) || isEdge(at, to) ? [[originalDataIndex, end]] : [];
  });
  return new Map(entries);
}
