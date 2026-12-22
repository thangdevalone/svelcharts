// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/radialBarSelectors.ts
import { computeRadialBarDataItems, type RadialBarDataItem } from '../core/polar/RadialBar.js';
import { combineAllBarPositions } from '../core/state/selectors/combiners/combineAllBarPositions.js';
import { combineBarPosition } from '../core/state/selectors/combiners/combineBarPosition.js';
import { combineBarSizeList } from '../core/state/selectors/combiners/combineBarSizeList.js';
import { combineStackedData } from '../core/state/selectors/combiners/combineStackedData.js';
import type { ChartData } from '../core/state/chartDataSlice.js';
import type { RadialBarSettings } from '../core/state/types/RadialBarSettings.js';
import { getBaseValueOfBar } from '../core/util/ChartUtils.js';
import { polarToCartesian } from '../core/util/PolarUtils.js';
import type { TickItem } from '../core/util/types.js';
import type { PolarChartState } from './PolarChartState.svelte.js';

const isRadialBar = (item: object): item is RadialBarSettings => (item as RadialBarSettings).type === 'radialBar';

/** Bars share the ring or the slice of their category, so the place of one depends on all the others. */
export function getRadialBarSectors(
  chart: PolarChartState,
  bar: RadialBarSettings,
  displayedData: ChartData,
): readonly RadialBarDataItem[] | undefined {
  const { polarLayout: layout, props, polarViewBox } = chart;
  const isCentric = layout === 'centric';
  const angle = chart.polarAxis('angleAxis', bar.angleAxisId);
  const radius = chart.polarAxis('radiusAxis', bar.radiusAxisId);
  const bandSize = chart.polarBandSize(radius, angle, 'itemTicks');
  if (!angle.withScale || !radius.withScale || !props.data || bandSize == null) return undefined;

  const neighbours = chart.itemSettings
    .filter(isRadialBar)
    .filter(
      (other) =>
        !other.hide && (isCentric ? other.angleAxisId === bar.angleAxisId : other.radiusAxisId === bar.radiusAxisId),
    );
  const position = combineBarPosition(
    combineAllBarPositions(
      combineBarSizeList(neighbours, props.barSize, undefined),
      props.maxBarSize,
      props.barGap,
      props.barCategoryGap,
      chart.polarBandSize(radius, angle, 'itemTicks', true) ?? bar.maxBarSize ?? props.maxBarSize ?? 0,
      bandSize,
      bar.maxBarSize,
    ),
    bar,
  );
  if (!position) return undefined;

  const numericAxis = isCentric ? radius : angle;
  const stackedData = combineStackedData(numericAxis.stackGroups, bar);
  return computeRadialBarDataItems({
    angleAxis: angle.withScale,
    angleAxisTicks: angle.ticks as TickItem[] | undefined,
    bandSize,
    baseValue: getBaseValueOfBar({ numericAxis: numericAxis.withScale! }),
    cells: undefined,
    cx: polarViewBox.cx,
    cy: polarViewBox.cy,
    dataKey: bar.dataKey,
    dataStartIndex: chart.chartData.dataStartIndex,
    displayedData,
    endAngle: polarViewBox.endAngle,
    layout,
    minAngle: bar.minAngle,
    minPointSize: bar.minPointSize,
    pos: position,
    radiusAxis: radius.withScale,
    radiusAxisTicks: radius.itemTicks as TickItem[] | undefined,
    stackedData: stackedData as never,
    stackedDomain: stackedData ? numericAxis.scale!.domain() : null,
    startAngle: polarViewBox.startAngle,
  }).map((sector) => ({
    ...sector,
    tooltipPosition: polarToCartesian(
      sector.cx,
      sector.cy,
      (sector.innerRadius + sector.outerRadius) / 2,
      (sector.startAngle + sector.endAngle) / 2,
    ),
  }));
}
