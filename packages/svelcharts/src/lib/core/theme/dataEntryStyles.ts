// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/theme/dataEntryStyles.ts (the parts that need no React)

import { readEntryFill } from '../fill/fillDefinitions.js';

/**
 * Explicit `fill` and `stroke` props of a graphical item, both keys present (possibly as `undefined`).
 * Spreading this object over themed props removes the theme colors
 * while keeping the colors the user set on the graphical item.
 */
export type UnthemedColors = { fill: string | undefined; stroke: string | undefined };

/**
 * Returns true if the graphical item props or the data entry define their own `fill` or `stroke`.
 * Such items and entries drop the theme `fill` and `stroke`, and keep the rest of the theme.
 * A fill object counts by its `color` only, so a fill object without a color keeps the theme colors.
 * @param entry props of graphical item, data entry, or anything else
 */
export function hasOwnColors(entry: unknown): boolean {
  if (entry == null || typeof entry !== 'object') {
    return false;
  }
  return readEntryFill(entry).color != null || Reflect.get(entry, 'stroke') != null;
}
