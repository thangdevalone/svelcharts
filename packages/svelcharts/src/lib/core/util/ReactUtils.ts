// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/ReactUtils.ts (the parts that need no React)

import type { ActiveDotType, DotType } from './types.js';

export const isClipDot = (dot: ActiveDotType | DotType): boolean => {
  if (dot && typeof dot === 'object' && 'clipDot' in dot) {
    return Boolean(dot.clipDot);
  }
  return true;
};
