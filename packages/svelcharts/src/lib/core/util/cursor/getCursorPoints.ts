// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/cursor/getCursorPoints.ts

import { polarToCartesian } from '../PolarUtils.js';
import {
  type CartesianLayout,
  type ChartOffsetInternal,
  type Coordinate,
  type PolarCoordinate,
  type PolarLayout,
  isPolarCoordinate,
} from '../types.js';
import { type RadialCursorPoints, getRadialCursorPoints } from './getRadialCursorPoints.js';

export function getCursorPoints(
  layout: CartesianLayout | PolarLayout,
  activeCoordinate: Coordinate | PolarCoordinate,
  offset: ChartOffsetInternal,
): [Coordinate, Coordinate] | RadialCursorPoints | undefined {
  if (layout === 'horizontal') {
    return [
      { x: activeCoordinate.x, y: offset.top },
      { x: activeCoordinate.x, y: offset.top + offset.height },
    ];
  }

  if (layout === 'vertical') {
    return [
      { x: offset.left, y: activeCoordinate.y },
      { x: offset.left + offset.width, y: activeCoordinate.y },
    ];
  }

  if (isPolarCoordinate(activeCoordinate)) {
    if (layout === 'centric') {
      const { cx, cy, innerRadius, outerRadius, angle } = activeCoordinate;
      const innerPoint = polarToCartesian(cx, cy, innerRadius, angle);
      const outerPoint = polarToCartesian(cx, cy, outerRadius, angle);
      return [
        { x: innerPoint.x, y: innerPoint.y },
        { x: outerPoint.x, y: outerPoint.y },
      ];
    }
    return getRadialCursorPoints(activeCoordinate);
  }

  return undefined;
}
