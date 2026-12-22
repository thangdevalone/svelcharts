// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/selectTooltipEventType.ts (the parts that need no React)

import type { TooltipEventType } from '../../util/types.js';
import type { SharedTooltipSettings } from '../tooltipSlice.js';

export function combineTooltipEventType(
  shared: SharedTooltipSettings,
  defaultTooltipEventType: TooltipEventType,
  validateTooltipEventTypes: ReadonlyArray<TooltipEventType> | undefined,
): TooltipEventType {
  if (shared == null) {
    return defaultTooltipEventType;
  }
  const eventType = shared ? 'axis' : 'item';
  if (validateTooltipEventTypes == null) {
    return defaultTooltipEventType;
  }
  return validateTooltipEventTypes.includes(eventType) ? eventType : defaultTooltipEventType;
}
