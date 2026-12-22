// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/theme/dataEntryStyles.ts (the parts that need no React)

import { readEntryFill } from '../fill/fillDefinitions.js';
import { svgPropertiesNoEventsFromUnknown } from '../util/svgPropertiesNoEvents.js';
import type { ColorGraphicalItemStyle, ColorStyles2D } from './themeFill.js';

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

type StyleWithoutColors = Omit<ColorGraphicalItemStyle, 'fill' | 'stroke'>;

const withoutColorsCache = new WeakMap<ColorGraphicalItemStyle, StyleWithoutColors>();

/**
 * Returns a copy of the style without its `fill` and `stroke`.
 * Every other key, `active` and `label` included, stays.
 * The result is cached, so the same style always returns the same object. That keeps theme selectors stable.
 * @param style theme style, for example an entry of `graphicalItems`
 */
export function withoutColors(style: ColorGraphicalItemStyle): StyleWithoutColors;

export function withoutColors(style: ColorGraphicalItemStyle | undefined): StyleWithoutColors | undefined;

export function withoutColors(style: ColorGraphicalItemStyle | undefined): StyleWithoutColors | undefined {
  if (style == null) {
    return undefined;
  }
  const cached = withoutColorsCache.get(style);
  if (cached != null) {
    return cached;
  }
  const { fill, stroke, ...rest } = style;
  withoutColorsCache.set(style, rest);
  return rest;
}

/**
 * Picks the themeable style properties that the data entry defines, and leaves out the undefined ones.
 * @param entry data entry
 */
export function getOwnStyles(entry: ColorStyles2D | null | undefined): ColorStyles2D {
  const result: ColorStyles2D = {};
  if (entry == null) {
    return result;
  }
  const entryFill = readEntryFill(entry).color;
  if (entryFill != null) {
    result.fill = entryFill;
  }
  if (entry.fillOpacity != null) {
    result.fillOpacity = entry.fillOpacity;
  }
  if (entry.stroke != null) {
    result.stroke = entry.stroke;
  }
  if (entry.strokeOpacity != null) {
    result.strokeOpacity = entry.strokeOpacity;
  }
  if (entry.strokeWidth != null) {
    result.strokeWidth = entry.strokeWidth;
  }
  if (entry.strokeDasharray != null) {
    result.strokeDasharray = entry.strokeDasharray;
  }
  return result;
}

/**
 * Returns the color overrides for a single data entry.
 * If the entry has its own colors, returns the unthemed colors which remove the theme colors from this entry.
 * Otherwise returns undefined, and the entry keeps the theme colors.
 * Either way, the entry keeps the other theme styles.
 *
 * @param entry data entry
 * @param unthemedColors result of {@link getUnthemedColors}, or undefined if there is no active theme
 */
export function getEntryStyleOverrides(
  entry: unknown,
  unthemedColors: UnthemedColors | undefined,
): UnthemedColors | undefined {
  if (unthemedColors == null || !hasOwnColors(entry)) {
    return undefined;
  }
  return unthemedColors;
}

/**
 * Picks the valid SVG properties of a data entry, without `id` so that rendered elements do not get duplicate DOM ids,
 * and without the React `ref` and `key`.
 * The raw entry, `id` included, stays available as `payload`.
 * Graphical items spread these after their own props, so the data entry wins.
 *
 * @param entry data entry
 */
export function getEntrySvgProps(entry: unknown): Record<string, unknown> {
  const { id, ref, key, ...props } = svgPropertiesNoEventsFromUnknown(entry) ?? {};
  if (props.fill != null && typeof props.fill !== 'string') {
    // a fill object paints through its definition; the shape gets its color, or keeps the fill of the graphical item
    const { fill, ...propsWithoutFill } = props;
    const { color } = readEntryFill(entry);
    return color == null ? propsWithoutFill : { ...propsWithoutFill, fill: color };
  }
  return props;
}
