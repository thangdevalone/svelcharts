// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/theme/themeFill.ts (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { GraphicalItemStyle, Styles2D } from './RechartsTheme.js';

/**
 * Theme styles with the `fill` as a plain color.
 */
export type ColorStyles2D = Omit<Styles2D, 'fill'> & { fill?: string };

/**
 * A theme entry of a graphical item with the `fill`, and the `fill` of its `active` styles, as plain colors.
 */
export type ColorGraphicalItemStyle = Omit<GraphicalItemStyle, 'fill' | 'active'> & {
  fill?: string;
  active?: ColorStyles2D;
};

/**
 * Returns the fill object of a theme `fill`, or undefined if the `fill` is a color.
 * @param fill the `fill` of a theme style
 */
export function getThemeFillObject(fill: string | RechartsFill | undefined): RechartsFill | undefined {
  return typeof fill === 'object' && fill != null ? fill : undefined;
}

function getFillColor(fill: string | RechartsFill | undefined): string | undefined {
  return getThemeFillObject(fill)?.color ?? (typeof fill === 'string' ? fill : undefined);
}

function hasColorFillsOnly(style: GraphicalItemStyle): style is ColorGraphicalItemStyle {
  return getThemeFillObject(style.fill) == null && getThemeFillObject(style.active?.fill) == null;
}

const withFillColorCache = new WeakMap<GraphicalItemStyle, ColorGraphicalItemStyle>();

/**
 * Returns the theme style with its fill objects replaced by their `color`,
 * for everything that paints with a plain color.
 * A fill object without `color` leaves no `fill`.
 * A style without fill objects comes back as it is. Otherwise the result is a copy, and it is cached,
 * so the same style always returns the same object. That keeps theme selectors stable.
 * @param style theme style, for example an entry of `graphicalItems`, or `grid`
 */
export function withFillColor(style: GraphicalItemStyle): ColorGraphicalItemStyle;

export function withFillColor(style: GraphicalItemStyle | undefined): ColorGraphicalItemStyle | undefined;

export function withFillColor(style: GraphicalItemStyle | undefined): ColorGraphicalItemStyle | undefined {
  if (style == null) {
    return undefined;
  }
  if (hasColorFillsOnly(style)) {
    return style;
  }
  const cached = withFillColorCache.get(style);
  if (cached != null) {
    return cached;
  }
  const { fill, active, ...rest } = style;
  const result: ColorGraphicalItemStyle = rest;
  const color = getFillColor(fill);
  if (color != null) {
    result.fill = color;
  }
  if (active != null) {
    result.active = withFillColor(active);
  }
  withFillColorCache.set(style, result);
  return result;
}
