// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/TooltipBoundingBox.tsx (the parts that need no React)

import type { EasingInput } from '../animation/easing.js';
import type { Size } from '../util/types.js';

export function resolveTransitionProperty(args: {
  prefersReducedMotion: boolean;
  isAnimationActive: boolean | 'auto';
  active: boolean;
  animationDuration: number;
  animationEasing: EasingInput;
}): `transform ${number}ms ${string}` | undefined {
  if (args.prefersReducedMotion && args.isAnimationActive === 'auto') {
    return undefined;
  }
  if (args.isAnimationActive && args.active) {
    const easing = typeof args.animationEasing === 'string' ? args.animationEasing : 'ease';
    return `transform ${args.animationDuration}ms ${easing}`;
  }
  return undefined;
}

/**
 * The wrapper can measure 0x0 while its content renders nothing,
 * for example a custom `content` that returns `null` while the Tooltip is inactive.
 *
 * @param box the last measured bounding box of the wrapper
 * @returns true if the box has both width and height
 */
export function hasSize(box: Size | null): box is Size {
  return box != null && box.width > 0 && box.height > 0;
}
