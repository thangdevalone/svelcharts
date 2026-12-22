// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/barSelectors.ts (the parts that need no React)

import { minPointSizeCallback } from '../../util/BarUtils.js';
import type { BarPositionPosition, StackId } from '../../util/ChartUtils.js';
import { mathSign } from '../../util/DataUtils.js';
import type { AllStackGroups } from '../../util/stacks/stackTypes.js';
import type { DataKey, LayoutType } from '../../util/types.js';
import type { BarSettings } from '../types/BarSettings.js';
import type { BaseAxisWithScale } from './axisSelectors.js';
import type { BarCategory } from './combiners/combineBarSizeList.js';

export type SizeList = ReadonlyArray<BarCategory>;

export type BarWithPosition = {
  stackId: StackId | undefined;
  /**
   * List of dataKeys of items stacked at this position.
   * All of these Bars are either sharing the same stackId,
   * or this is an array with one Bar because it has no stackId defined.
   *
   * This structure limits us to having one dataKey only once per stack which I think is reasonable.
   * People who want to have the same data twice can duplicate their data to have two distinct dataKeys.
   */
  dataKeys: ReadonlyArray<DataKey<any>>;
  /**
   * Position of this stack in absolute pixels measured from the start of the chart
   */
  position: BarPositionPosition;
};

/** How far the segments before this one in the same stack were pushed out by their own `minPointSize`, by data index. */
export const combineStackedMinPointSizeShift = (
  stackGroups: AllStackGroups | undefined,
  barSettings: BarSettings | undefined,
  layout: LayoutType,
  xAxis: BaseAxisWithScale | undefined,
  yAxis: BaseAxisWithScale | undefined,
): ReadonlyArray<number> | undefined => {
  if (stackGroups == null || barSettings?.stackId == null) {
    return undefined;
  }
  const stackGroup = stackGroups[barSettings.stackId];
  if (stackGroup == null) {
    return undefined;
  }
  const numericAxis = layout === 'horizontal' ? yAxis : xAxis;
  if (numericAxis?.scale == null) {
    return undefined;
  }
  const { stackedData, graphicalItems } = stackGroup;
  const myIndex = graphicalItems.findIndex((item) => item.id === barSettings.id);
  if (myIndex <= 0) {
    return undefined;
  }
  const shifts: Array<number> = [];
  for (let seriesIndex = 0; seriesIndex < myIndex; seriesIndex++) {
    const series = stackedData[seriesIndex];
    const item = graphicalItems[seriesIndex];
    if (series == null || item == null || item.type !== 'bar') {
      continue;
    }
    const minPointSizeProp = item.minPointSize;
    series.forEach((point, dataIndex) => {
      if (point == null) {
        return;
      }
      const start = numericAxis.scale.map(point[0]);
      const end = numericAxis.scale.map(point[1]);
      if (start == null || end == null) {
        return;
      }
      const naturalSize = layout === 'horizontal' ? start - end : end - start;
      const minPointSize = minPointSizeCallback(minPointSizeProp, 0)(point[1], dataIndex);
      if (Math.abs(minPointSize) > 0 && Math.abs(naturalSize) < Math.abs(minPointSize)) {
        const delta = mathSign(naturalSize || minPointSize) * (Math.abs(minPointSize) - Math.abs(naturalSize));
        shifts[dataIndex] = (shifts[dataIndex] ?? 0) + delta;
      }
    });
  }
  return shifts;
};
