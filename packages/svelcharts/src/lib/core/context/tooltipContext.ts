// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/context/tooltipContext.tsx (the parts that need no React)

import type { TooltipPayload } from '../state/tooltipSlice.js';
import type { Coordinate } from '../util/types.js';

/**
 * Some graphical items choose to provide more information to the tooltip
 * and some do not.
 */
export type TooltipTriggerInfo = {
  tooltipPayload?: TooltipPayload;
  tooltipPosition?: Coordinate;
};
