// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Rectangle.tsx (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { SVGProps } from '../platform.js';

/**
 * @inline
 * @public
 */
export type RectRadius = number | [number, number, number, number];

interface RectangleProps {
  fill?: string | RechartsFill;
  className?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  /** One radius for all corners, or one for each, clockwise from the top left. */
  radius?: RectRadius;
}

/**
 * @public
 */
export type Props = Omit<SVGProps<SVGPathElement>, 'radius' | 'fill'> & RectangleProps;
