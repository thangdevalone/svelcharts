// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/barStackSelectors.ts (the parts that need no React)

import type { RectRadius } from '../../shape/Rectangle.js';
import type { BarSettings } from '../types/BarSettings.js';

/** Complete non-negative number with an optional px suffix. Other units are rejected. */
const PIXEL_STROKE_WIDTH = /^\+?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?:px)?$/i;

const parseStrokeWidth = (strokeWidth: number | string | undefined): number => {
  if (typeof strokeWidth === 'string') {
    const trimmed = strokeWidth.trim();
    if (!PIXEL_STROKE_WIDTH.test(trimmed)) {
      return 0;
    }
    // '1e400' matches but overflows to Infinity
    const parsed = parseFloat(trimmed);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (strokeWidth == null || !Number.isFinite(strokeWidth) || strokeWidth < 0) {
    return 0;
  }
  return strokeWidth;
};

export const combineMaxStrokeWidthOfStack = (allBars: ReadonlyArray<Pick<BarSettings, 'strokeWidth'>>): number =>
  allBars.reduce(
    (max: number, bar: Pick<BarSettings, 'strokeWidth'>) => Math.max(max, parseStrokeWidth(bar.strokeWidth)),
    0,
  );

export type BarStackItem = { x: number; y: number; width: number; height: number };

export const expandRectangle = (
  rect1: BarStackItem | undefined,
  rect2: BarStackItem | undefined,
): BarStackItem | undefined => {
  const first = rect1 ?? rect2;
  if (!first) {
    return undefined;
  }
  // A lone rectangle goes through the same normalization, so that negative values do not keep a negative height
  const second = rect2 ?? first;
  const x = Math.min(first.x, first.x + first.width, second.x, second.x + second.width);
  const y = Math.min(first.y, first.y + first.height, second.y, second.y + second.height);
  const maxX = Math.max(first.x, first.x + first.width, second.x, second.x + second.width);
  const maxY = Math.max(first.y, first.y + first.height, second.y, second.y + second.height);
  const width = maxX - x;
  const height = maxY - y;
  return { x, y, width, height };
};

export const inflateRectangle = (rect: BarStackItem, inflation: number): BarStackItem => {
  if (inflation === 0) {
    return rect;
  }
  return {
    x: Math.min(rect.x, rect.x + rect.width) - inflation,
    y: Math.min(rect.y, rect.y + rect.height) - inflation,
    width: Math.abs(rect.width) + 2 * inflation,
    height: Math.abs(rect.height) + 2 * inflation,
  };
};

export const inflateRadius = (radius: RectRadius, inflation: number): RectRadius => {
  if (inflation === 0) {
    return radius;
  }
  const inflateCorner = (corner: number): number => (corner > 0 ? corner + inflation : corner);
  if (typeof radius === 'number') {
    return inflateCorner(radius);
  }
  return [inflateCorner(radius[0]), inflateCorner(radius[1]), inflateCorner(radius[2]), inflateCorner(radius[3])];
};
