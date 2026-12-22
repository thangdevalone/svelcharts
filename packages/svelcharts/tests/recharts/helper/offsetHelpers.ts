// Ported from Recharts 3.11.3 (MIT), commit c4491f1: test/helper/offsetHelpers.ts
import { type ChartOffsetInternal } from '../../../src/lib/core/util/types.js';

export const emptyOffset: ChartOffsetInternal = {
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
  width: 0,
  height: 0,
  brushBottom: 0,
};

export function makeChartOffset(partialOffset: Partial<ChartOffsetInternal>): ChartOffsetInternal {
  return {
    ...emptyOffset,
    ...partialOffset,
  };
}
