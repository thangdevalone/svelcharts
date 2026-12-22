// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/getRadiusAndStrokeWidthFromDot.tsx

import { svgPropertiesNoEventsFromUnknown } from './svgPropertiesNoEvents.js';
import type { ActiveDotType, DotType } from './types.js';

export function getRadiusAndStrokeWidthFromDot(dot: ActiveDotType | DotType): {
  r: number;
  strokeWidth: number;
} {
  const props = svgPropertiesNoEventsFromUnknown(dot);
  const defaultR = 3;
  const defaultStrokeWidth = 2;
  if (props != null) {
    const { r, strokeWidth } = props;
    let realR = Number(r);
    let realStrokeWidth = Number(strokeWidth);
    if (Number.isNaN(realR) || realR < 0) {
      realR = defaultR;
    }
    if (Number.isNaN(realStrokeWidth) || realStrokeWidth < 0) {
      realStrokeWidth = defaultStrokeWidth;
    }
    return {
      r: realR,
      strokeWidth: realStrokeWidth,
    };
  }
  return {
    r: defaultR,
    strokeWidth: defaultStrokeWidth,
  };
}
