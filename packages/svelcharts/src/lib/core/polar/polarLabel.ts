// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Label.tsx (the polar parts that need no React)

import type { TextAnchor, TextVerticalAnchor } from '../component/Text.js';
import { isNumber, mathSign } from '../util/DataUtils.js';
import { polarToCartesian } from '../util/PolarUtils.js';
import type { PolarViewBoxRequired } from '../util/types.js';

/** Positions that write along the arc of a sector. */
export type RadialLabelPosition = 'insideStart' | 'insideEnd' | 'end';

export const isRadialLabelPosition = (position: unknown): position is RadialLabelPosition =>
  position === 'insideStart' || position === 'insideEnd' || position === 'end';

export const isPolarViewBox = (viewBox: object | undefined): viewBox is PolarViewBoxRequired =>
  viewBox != null && 'cx' in viewBox && isNumber(viewBox.cx);

const getDeltaAngle = (startAngle: number, endAngle: number) => {
  const sign = mathSign(endAngle - startAngle);
  const deltaAngle = Math.min(Math.abs(endAngle - startAngle), 360);

  return sign * deltaAngle;
};

/** The circle that the text follows, as path data. */
export const getRadialLabelPath = (
  position: RadialLabelPosition,
  offset: number,
  { cx, cy, innerRadius, outerRadius, startAngle, endAngle, clockWise }: PolarViewBoxRequired,
  /** Length by which the path starts earlier, so that a background has room in front of the text. */
  padding = 0,
): string => {
  const radius = (innerRadius + outerRadius) / 2;
  const deltaAngle = getDeltaAngle(startAngle, endAngle);
  const sign = deltaAngle >= 0 ? 1 : -1;
  let labelAngle: number, direction: boolean;

  switch (position) {
    case 'insideStart':
      labelAngle = startAngle + sign * offset;
      direction = clockWise;
      break;
    case 'insideEnd':
      labelAngle = endAngle - sign * offset;
      direction = !clockWise;
      break;
    default:
      labelAngle = endAngle + sign * offset;
      direction = clockWise;
      break;
  }

  direction = deltaAngle <= 0 ? direction : !direction;

  const directionSign = direction ? 1 : -1;
  const paddingAngle = radius > 0 ? (padding / radius) * (180 / Math.PI) : 0;
  const pathStartAngle = labelAngle - directionSign * paddingAngle;
  const startPoint = polarToCartesian(cx, cy, radius, pathStartAngle);
  const endPoint = polarToCartesian(cx, cy, radius, pathStartAngle + directionSign * 359);
  return `M${startPoint.x},${startPoint.y}
    A${radius},${radius},0,1,${direction ? 0 : 1},
    ${endPoint.x},${endPoint.y}`;
};

export type PolarLabelAttributes = {
  x: number;
  y: number;
  textAnchor: TextAnchor;
  verticalAnchor: TextVerticalAnchor;
};

export const getAttrsOfPolarLabel = (
  viewBox: PolarViewBoxRequired,
  offset: number,
  position: string | object | undefined,
): PolarLabelAttributes => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle } = viewBox;
  const midAngle = (startAngle + endAngle) / 2;

  if (position === 'outside') {
    const { x, y } = polarToCartesian(cx, cy, outerRadius + offset, midAngle);
    return { x, y, textAnchor: x >= cx ? 'start' : 'end', verticalAnchor: 'middle' };
  }

  if (position === 'center') {
    return { x: cx, y: cy, textAnchor: 'middle', verticalAnchor: 'middle' };
  }

  if (position === 'centerTop') {
    return { x: cx, y: cy, textAnchor: 'middle', verticalAnchor: 'start' };
  }

  if (position === 'centerBottom') {
    return { x: cx, y: cy, textAnchor: 'middle', verticalAnchor: 'end' };
  }

  const r = (innerRadius + outerRadius) / 2;
  const { x, y } = polarToCartesian(cx, cy, r, midAngle);
  return { x, y, textAnchor: 'middle', verticalAnchor: 'middle' };
};
