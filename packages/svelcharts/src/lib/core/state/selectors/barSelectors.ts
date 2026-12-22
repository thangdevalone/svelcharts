// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/barSelectors.ts (the parts that need no React)

import type { BarPositionPosition, StackId } from '../../util/ChartUtils.js';
import type { DataKey } from '../../util/types.js';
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
