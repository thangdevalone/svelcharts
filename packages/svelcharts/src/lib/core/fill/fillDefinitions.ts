// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/fill/fillDefinitions.tsx (the parts that need no React)

import type { ComponentType } from '../platform.js';
import type { RechartsFill, RechartsFillDefinitionProps } from './RechartsFill.js';

const entryFillCache = new WeakMap<object, RechartsFill>();

/**
 * Returns true if the value can be rendered as a React component: a function, or a memo or forwardRef object.
 * @param value the `definition` from a data entry
 */
function isDefinitionComponent(value: unknown): value is ComponentType<RechartsFillDefinitionProps> {
  return typeof value === 'function' || (value != null && typeof value === 'object' && '$$typeof' in value);
}

/**
 * Reads the `fill` of a data entry, which can be a color string or a fill object.
 * Data entries have no types, so this checks that an object has a `definition` before treating it as a fill object.
 * Anything else counts as no fill.
 * @param entry the data entry, possibly merged with the props of its Cell
 */
export function readEntryFill(entry: unknown): {
  color: string | undefined;
  fillObject: RechartsFill | undefined;
} {
  if (entry == null || typeof entry !== 'object' || !('fill' in entry)) {
    return { color: undefined, fillObject: undefined };
  }
  const { fill } = entry;
  if (typeof fill === 'string') {
    return { color: fill, fillObject: undefined };
  }
  if (fill == null || typeof fill !== 'object') {
    return { color: undefined, fillObject: undefined };
  }
  const cached = entryFillCache.get(fill);
  if (cached != null) {
    return { color: cached.color, fillObject: cached };
  }
  const definition = 'definition' in fill ? fill.definition : undefined;
  if (!isDefinitionComponent(definition)) {
    return { color: undefined, fillObject: undefined };
  }
  const color = 'color' in fill && typeof fill.color === 'string' ? fill.color : undefined;
  // the same data entry gives the same fill object, so that it stays stable between renders
  const fillObject: RechartsFill = { color, definition };
  entryFillCache.set(fill, fillObject);
  return { color, fillObject };
}

/**
 * Returns the item without the fill object that its data entry may have spread into it.
 * The item keeps the color of the fill object, or no `fill` at all, so that it takes the fill of the graphical item.
 * Shapes never get a fill object, only colors and `url(#…)` references.
 * @param item the item computed from the data entry, with the entry spread into it
 * @param entry the data entry, possibly merged with the props of its Cell
 */
export function withEntryFillColor<T extends object>(item: T, entry: unknown): T {
  const { color, fillObject } = readEntryFill(entry);
  if (fillObject == null) {
    return item;
  }
  if (color != null) {
    return { ...item, fill: color };
  }
  const itemWithoutFill = { ...item };
  Reflect.deleteProperty(itemWithoutFill, 'fill');
  return itemWithoutFill;
}
