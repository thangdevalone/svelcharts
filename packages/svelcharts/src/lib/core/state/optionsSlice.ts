// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/optionsSlice.ts (the parts that need no React)

import { isNan } from '../util/DataUtils.js';
import type { TooltipIndex, TooltipPayloadSearcher } from './tooltipSlice.js';

export const arrayTooltipSearcher: TooltipPayloadSearcher = (
  data: unknown,
  strIndex: TooltipIndex,
): unknown | undefined => {
  if (!strIndex) return undefined;
  if (!Array.isArray(data)) return undefined;
  const numIndex = Number.parseInt(strIndex, 10);
  if (isNan(numIndex)) {
    return undefined;
  }
  return data[numIndex];
};
