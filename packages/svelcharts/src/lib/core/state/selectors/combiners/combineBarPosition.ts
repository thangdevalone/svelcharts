// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/combiners/combineBarPosition.ts

import type { BarPositionPosition } from '../../../util/ChartUtils.js';
import type { MaybeStackedGraphicalItem } from '../../types/StackedGraphicalItem.js';
import type { BarWithPosition } from '../barSelectors.js';

export const combineBarPosition = (
  allBarPositions: ReadonlyArray<BarWithPosition> | undefined,
  barSettings: MaybeStackedGraphicalItem | undefined,
): BarPositionPosition | undefined => {
  if (allBarPositions == null || barSettings == null) {
    return undefined;
  }
  const position = allBarPositions.find(
    (p: BarWithPosition) =>
      p.stackId === barSettings.stackId && barSettings.dataKey != null && p.dataKeys.includes(barSettings.dataKey),
  );
  if (position == null) {
    return undefined;
  }
  return position.position;
};
