// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Text.tsx (the parts that need no React)

import type { SVGProps } from '../platform.js';

/**
 * @inline
 * @public
 */
export type TextAnchor = 'start' | 'middle' | 'end' | 'inherit';

/**
 * @inline
 * @public
 */
export type TextVerticalAnchor = 'start' | 'middle' | 'end';

/**
 * Props of the shape that is drawn behind the text.
 * Accepts the usual SVG `<rect>` attributes, such as `fill`, `fillOpacity`, `stroke`, `rx` and `className`.
 * Straight text uses a rectangle; text on a path uses a stroked copy of that path.
 * The position and size are measured from the rendered text.
 *
 * @since 3.11
 * @public
 */
export type TextBackgroundProps = Omit<
  SVGProps<SVGRectElement>,
  'x' | 'y' | 'width' | 'height' | 'ref' | 'children' | 'transform'
> & {
  /**
   * Space between the text and the edge of the background, in pixels.
   * A number applies the same padding on all sides, an object sets horizontal and vertical padding separately.
   *
   * @defaultValue { x: 4, y: 2 }
   */
  padding?: number | { x?: number; y?: number };
  /**
   * zIndex layer of the background in a `Label` or `LabelList` inside a chart.
   * `Text` used on its own ignores it and draws the background right before the text,
   * because `Text` has no zIndex either. Without knowing which layer the text renders in,
   * a background in any other layer could end up above its own text, so right before the text is the only safe place.
   * In a label with a nonzero zIndex, 0 becomes -1, because layer 0 renders inside the label's own layer.
   *
   * @defaultValue 100 below the label zIndex, which is `DefaultZIndexes.labelBackground` for default labels
   */
  zIndex?: number;
};
