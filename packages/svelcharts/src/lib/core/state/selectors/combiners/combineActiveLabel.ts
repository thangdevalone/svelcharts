// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/combiners/combineActiveLabel.ts

import type { ActiveLabel } from '../../../synchronisation/types.js';
import { isNan } from '../../../util/DataUtils.js';
import type { TickItem } from '../../../util/types.js';
import type { TooltipIndex } from '../../tooltipSlice.js';

export const combineActiveLabel = (
  tooltipTicks: ReadonlyArray<TickItem> | undefined,
  activeIndex: TooltipIndex,
): ActiveLabel => {
  const n = Number(activeIndex);
  if (isNan(n) || activeIndex == null) {
    return undefined;
  }
  return n >= 0 ? tooltipTicks?.[n]?.value : undefined;
};
