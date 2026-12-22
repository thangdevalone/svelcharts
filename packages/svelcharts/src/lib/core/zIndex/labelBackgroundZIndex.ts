// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/zIndex/labelBackgroundZIndex.tsx (the parts that need no React)

import type { TextBackgroundProps } from '../component/Text.js';
import { DefaultZIndexes } from './DefaultZIndexes.js';

/**
 * Space between a label and its background, so you can put your own elements between them.
 */
const labelBackgroundGap = DefaultZIndexes.label - DefaultZIndexes.labelBackground;

/**
 * Returns the zIndex for the backgrounds of labels rendered at `labelZIndex`.
 * An explicit `zIndex` in the background settings wins.
 * Otherwise, the backgrounds render `labelBackgroundGap` layers below the labels,
 * which is `DefaultZIndexes.labelBackground` for labels in the default label layer.
 * A result of 0 becomes -1, because zIndex 0 renders inside the label's own layer.
 * Labels in the default layer (zIndex 0 or `undefined`) render without portals,
 * so they get only the explicit `zIndex`, or `undefined`.
 *
 * @param labelZIndex zIndex of the label or label list
 * @param background `background` prop of the label or label list
 * @returns zIndex of the label backgrounds
 */
export function getLabelBackgroundZIndex(
  labelZIndex: number | undefined,
  background: boolean | TextBackgroundProps | undefined,
): number | undefined {
  const explicitZIndex = typeof background === 'object' ? background.zIndex : undefined;
  if (labelZIndex == null || labelZIndex === 0) {
    return explicitZIndex;
  }
  const zIndex = explicitZIndex ?? labelZIndex - labelBackgroundGap;
  // zIndex 0 renders without a portal, in the label's own layer, so go one layer lower
  return zIndex === 0 ? -1 : zIndex;
}
