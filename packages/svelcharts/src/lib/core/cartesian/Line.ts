// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/Line.tsx (the parts that need no React)

import type { ChartData } from '../state/chartDataSlice.js';
import type { BaseAxisWithScale } from '../state/selectors/axisSelectors.js';
import { getCateCoordinateOfLine, getValueByDataKey } from '../util/ChartUtils.js';
import { isNullish } from '../util/DataUtils.js';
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
