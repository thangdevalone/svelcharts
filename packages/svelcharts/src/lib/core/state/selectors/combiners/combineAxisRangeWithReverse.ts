// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/combiners/combineAxisRangeWithReverse.ts

import type { BaseCartesianAxis } from '../../cartesianAxisSlice.js';
import type { AxisRange } from '../axisSelectors.js';

export const combineAxisRangeWithReverse = (
  axisSettings: BaseCartesianAxis | undefined,
  axisRange: AxisRange | undefined,
): AxisRange | undefined => {
  if (!axisSettings || !axisRange) {
    return undefined;
  }
  if (axisSettings?.reversed) {
    return [axisRange[1], axisRange[0]];
  }
  return axisRange;
};
