// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/PolarAngleAxis.tsx, PolarRadiusAxis.tsx and PolarGrid.tsx (the parts that need no React)

import type { TextAnchor, TextVerticalAnchor } from '../component/Text.js';
import { degreeToRadian, polarToCartesian } from '../util/PolarUtils.js';
import type { PolarViewBoxRequired, TickItem } from '../util/types.js';

const eps = 1e-5;
const COS_45 = Math.cos(degreeToRadian(45));

export type AngleTickOrientation = 'inner' | 'outer';
export type RadiusTickOrientation = 'left' | 'right' | 'middle';

export const getAngleTickLineCoord = (
  data: TickItem,
  {
    cx,
    cy,
    radius,
    orientation,
    tickSize,
  }: { cx: number; cy: number; radius: number; orientation: AngleTickOrientation; tickSize: number },
): { x1: number; y1: number; x2: number; y2: number } => {
  const tickLineSize = tickSize || 8;
  const p1 = polarToCartesian(cx, cy, radius, data.coordinate);
  const p2 = polarToCartesian(cx, cy, radius + (orientation === 'inner' ? -1 : 1) * tickLineSize, data.coordinate);
  return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
};

export const getAngleTickTextAnchor = (data: TickItem, orientation: AngleTickOrientation): TextAnchor => {
  const cos = Math.cos(degreeToRadian(-data.coordinate));
  if (cos > eps) {
    return orientation === 'outer' ? 'start' : 'end';
  }
  if (cos < -eps) {
    return orientation === 'outer' ? 'end' : 'start';
  }
  return 'middle';
};

export const getAngleTickTextVerticalAnchor = (data: TickItem): TextVerticalAnchor => {
  const cos = Math.cos(degreeToRadian(-data.coordinate));
  const sin = Math.sin(degreeToRadian(-data.coordinate));

  // handle top and bottom sectors: 90±45deg and 270±45deg
  if (Math.abs(cos) <= COS_45) {
    // sin > 0: top sector, sin < 0: bottom sector
    return sin > 0 ? 'start' : 'end';
  }

  return 'middle';
};

export const getRadiusTickTextAnchor = (orientation: RadiusTickOrientation): TextAnchor => {
  switch (orientation) {
    case 'left':
      return 'end';
    case 'right':
      return 'start';
    default:
      return 'middle';
  }
};

/** The radii between the first and the last tick. Loops, so that a long axis cannot overflow the call stack. */
export const getRadiusExtent = (ticks: ReadonlyArray<TickItem>): [number, number] =>
  ticks.reduce(
    (result: [number, number], entry: TickItem): [number, number] => [
      Math.min(result[0], entry.coordinate),
      Math.max(result[1], entry.coordinate),
    ],
    [Infinity, -Infinity],
  );

/** What the labels of the radius axis are placed on: a sector that is only a line. */
export const getRadiusAxisViewBox = (
  angle: number,
  cx: number,
  cy: number,
  ticks: ReadonlyArray<TickItem>,
): PolarViewBoxRequired => {
  const [min, max] = ticks.length > 0 ? getRadiusExtent(ticks) : [0, 0];
  return {
    cx,
    cy,
    startAngle: angle,
    endAngle: angle,
    innerRadius: min || 0,
    outerRadius: max || 0,
    clockWise: false,
  };
};

export const getGridPolygonPath = (radius: number, cx: number, cy: number, polarAngles: ReadonlyArray<number>) => {
  let path = '';

  polarAngles.forEach((angle: number, i: number) => {
    const point = polarToCartesian(cx, cy, radius, angle);

    if (i) {
      path += `L ${point.x},${point.y}`;
    } else {
      path += `M ${point.x},${point.y}`;
    }
  });
  path += 'Z';

  return path;
};
