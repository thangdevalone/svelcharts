// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/combiners/combineDisplayedStackedData.ts

import { getValueByDataKey } from '../../../util/ChartUtils.js';
import { getStackSeriesIdentifier } from '../../../util/stacks/getStackSeriesIdentifier.js';
import type { StackSeriesIdentifier } from '../../../util/stacks/stackTypes.js';
import type { BaseCartesianAxis } from '../../cartesianAxisSlice.js';
import type { ChartDataState } from '../../chartDataSlice.js';
import type { DefinitelyStackedGraphicalItem } from '../../types/StackedGraphicalItem.js';

/**
 * In a stacked chart, each graphical item has its own data. That data could be either:
 * - defined on the chart root, in which case the item gets a unique dataKey
 * - or defined on the item itself, in which case multiple items can share the same dataKey
 *
 * That means we cannot use the dataKey as a unique identifier for the item.
 *
 * This type represents a single data point in a stacked chart, where each key is a series identifier
 * and the value is the numeric value for that series using the numerical axis dataKey.
 */
export type DisplayedStackedDataPoint = Record<StackSeriesIdentifier, number>;

export type DisplayedStackedData = ReadonlyArray<DisplayedStackedDataPoint>;

export function combineDisplayedStackedData(
  stackedGraphicalItems: ReadonlyArray<DefinitelyStackedGraphicalItem>,
  { chartData = [] }: ChartDataState,
  tooltipAxisSettings: BaseCartesianAxis,
): DisplayedStackedData {
  const { allowDuplicatedCategory, dataKey: tooltipDataKey } = tooltipAxisSettings;

  // A map of tooltip data keys to the stacked data points
  const knownItemsByDataKey = new Map<string | number, DisplayedStackedDataPoint>();

  stackedGraphicalItems.forEach((item) => {
    // If there is no data on the individual item then we use the root chart data
    const resolvedData = item.data ?? chartData;
    if (resolvedData == null || resolvedData.length === 0) {
      // if that doesn't work then we skip this item
      return;
    }
    const stackIdentifier = getStackSeriesIdentifier(item);
    resolvedData.forEach((entry, index) => {
      const tooltipValue =
        tooltipDataKey == null || allowDuplicatedCategory
          ? index
          : String(getValueByDataKey(entry, tooltipDataKey, null));
      const numericValue = getValueByDataKey(entry, item.dataKey, 0);
      const curr: DisplayedStackedDataPoint = knownItemsByDataKey.get(tooltipValue) ?? {};
      Object.assign(curr, { [stackIdentifier]: numericValue });
      knownItemsByDataKey.set(tooltipValue, curr);
    });
  });
  return Array.from(knownItemsByDataKey.values());
}
