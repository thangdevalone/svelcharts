// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Sector.tsx (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { SVGProps } from '../platform.js';
import { getPercentValue, mathSign } from '../util/DataUtils.js';
import { isWellBehavedNumber } from '../util/isWellBehavedNumber.js';
import { RADIAN, polarToCartesian } from '../util/PolarUtils.js';
import { roundTemplateLiteral } from '../util/round.js';
import type { GeometrySector, GeometrySectorWithCornerRadius } from '../util/types.js';

interface SectorProps {
  fill?: string | RechartsFill;
  className?: string;
  cx?: number;
  cy?: number;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
  cornerRadius?: number;
  forceCornerRadius?: boolean;
  cornerIsExternal?: boolean;
}

/**
 * SVG cx, cy are `string | number | undefined`, but internally we use `number` so let's
 * override the types here.
 * @public
 */
export type Props = Omit<SVGProps<SVGPathElement>, 'cx' | 'cy' | 'dangerouslySetInnerHTML' | 'fill'> &
  Partial<SectorProps>;

const getDeltaAngle = (startAngle: number, endAngle: number) => {
  const sign = mathSign(endAngle - startAngle);
  const deltaAngle = Math.min(Math.abs(endAngle - startAngle), 359.999);

  return sign * deltaAngle;
};

interface TangentCircleDef {
  cx: number;
  cy: number;
  radius: number;
  angle: number;
  sign: number;
  isExternal?: boolean;
  cornerRadius: number;
  cornerIsExternal?: boolean;
}

const getTangentCircle = ({
  cx,
  cy,
  radius,
  angle,
  sign,
  isExternal,
  cornerRadius,
  cornerIsExternal,
}: TangentCircleDef) => {
  const centerRadius = cornerRadius * (isExternal ? 1 : -1) + radius;
  const theta = Math.asin(cornerRadius / centerRadius) / RADIAN;
  const centerAngle = cornerIsExternal ? angle : angle + sign * theta;
  const center = polarToCartesian(cx, cy, centerRadius, centerAngle);
  // The coordinate of point which is tangent to the circle
  const circleTangency = polarToCartesian(cx, cy, radius, centerAngle);
  // The coordinate of point which is tangent to the radius line
  const lineTangencyAngle = cornerIsExternal ? angle - sign * theta : angle;
  const lineTangency = polarToCartesian(cx, cy, centerRadius * Math.cos(theta * RADIAN), lineTangencyAngle);
  return { center, circleTangency, lineTangency, theta };
};

const getSectorPath = ({ cx, cy, innerRadius, outerRadius, startAngle, endAngle }: GeometrySector) => {
  const angle = getDeltaAngle(startAngle, endAngle);

  // When the angle of sector equals to 360, star point and end point coincide
  const tempEndAngle = startAngle + angle;
  const outerStartPoint = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEndPoint = polarToCartesian(cx, cy, outerRadius, tempEndAngle);

  let path = roundTemplateLiteral`M ${outerStartPoint.x},${outerStartPoint.y}
    A ${outerRadius},${outerRadius},0,
    ${+(Math.abs(angle) > 180)},${+(startAngle > tempEndAngle)},
    ${outerEndPoint.x},${outerEndPoint.y}
  `;

  if (innerRadius > 0) {
    const innerStartPoint = polarToCartesian(cx, cy, innerRadius, startAngle);
    const innerEndPoint = polarToCartesian(cx, cy, innerRadius, tempEndAngle);
    path += roundTemplateLiteral`L ${innerEndPoint.x},${innerEndPoint.y}
            A ${innerRadius},${innerRadius},0,
            ${+(Math.abs(angle) > 180)},${+(startAngle <= tempEndAngle)},
            ${innerStartPoint.x},${innerStartPoint.y} Z`;
  } else {
    path += roundTemplateLiteral`L ${cx},${cy} Z`;
  }

  return path;
};

/**
 * Returns the SVG path of a sector with rounded corners.
 * If the sector is too narrow for the full cornerRadius, the corners shrink to fit, unless forceCornerRadius is set.
 */
const getSectorWithCorner = ({
  cx,
  cy,
  innerRadius,
  outerRadius,
  cornerRadius,
  forceCornerRadius,
  cornerIsExternal,
  startAngle,
  endAngle,
}: GeometrySectorWithCornerRadius) => {
  const sign = mathSign(endAngle - startAngle);
  const deltaAngle = Math.abs(startAngle - endAngle);
  /*
   * In a narrow sector, the two corners of the same arc would overlap.
   * Instead of dropping the rounded corners, shrink them to the largest radius that still fits, like d3-shape does.
   * With α being half of the sector angle, a circle that touches both radial edges and the outer arc
   * has radius outerRadius * sin(α) / (1 + sin(α)),
   * and a circle that touches both radial edges and the inner arc has radius innerRadius * sin(α) / (1 - sin(α)).
   */
  const shouldFitCorners = !forceCornerRadius && !cornerIsExternal && deltaAngle < 180;
  const sinHalfAngle = Math.sin((deltaAngle / 2) * RADIAN);
  const outerCornerRadius = shouldFitCorners
    ? Math.min(cornerRadius, (outerRadius * sinHalfAngle) / (1 + sinHalfAngle))
    : cornerRadius;
  const innerCornerRadius = shouldFitCorners
    ? Math.min(cornerRadius, (innerRadius * sinHalfAngle) / (1 - sinHalfAngle))
    : cornerRadius;
  const {
    circleTangency: soct,
    lineTangency: solt,
    theta: sot,
  } = getTangentCircle({
    cx,
    cy,
    radius: outerRadius,
    angle: startAngle,
    sign,
    cornerRadius: outerCornerRadius,
    cornerIsExternal,
  });
  const {
    circleTangency: eoct,
    lineTangency: eolt,
    theta: eot,
  } = getTangentCircle({
    cx,
    cy,
    radius: outerRadius,
    angle: endAngle,
    sign: -sign,
    cornerRadius: outerCornerRadius,
    cornerIsExternal,
  });
  const outerArcAngle = cornerIsExternal
    ? Math.abs(startAngle - endAngle)
    : Math.abs(startAngle - endAngle) - sot - eot;

  /*
   * The corners only overlap here when forceCornerRadius is set, otherwise they have been shrunk to fit.
   * Floating point rounding can make outerArcAngle slightly negative when the corners fit exactly,
   * so a negative outerArcAngle alone must not drop the rounded corners.
   */
  if (outerArcAngle < 0 && forceCornerRadius) {
    return roundTemplateLiteral`M ${solt.x},${solt.y}
      a${cornerRadius},${cornerRadius},0,0,1,${cornerRadius * 2},0
      a${cornerRadius},${cornerRadius},0,0,1,${-cornerRadius * 2},0
    `;
  }

  let path = roundTemplateLiteral`M ${solt.x},${solt.y}
    A${outerCornerRadius},${outerCornerRadius},0,0,${+(sign < 0)},${soct.x},${soct.y}
    A${outerRadius},${outerRadius},0,${+(outerArcAngle > 180)},${+(sign < 0)},${eoct.x},${eoct.y}
    A${outerCornerRadius},${outerCornerRadius},0,0,${+(sign < 0)},${eolt.x},${eolt.y}
  `;

  if (innerRadius > 0) {
    const {
      circleTangency: sict,
      lineTangency: silt,
      theta: sit,
    } = getTangentCircle({
      cx,
      cy,
      radius: innerRadius,
      angle: startAngle,
      sign,
      isExternal: true,
      cornerRadius: innerCornerRadius,
      cornerIsExternal,
    });
    const {
      circleTangency: eict,
      lineTangency: eilt,
      theta: eit,
    } = getTangentCircle({
      cx,
      cy,
      radius: innerRadius,
      angle: endAngle,
      sign: -sign,
      isExternal: true,
      cornerRadius: innerCornerRadius,
      cornerIsExternal,
    });
    const innerArcAngle = cornerIsExternal
      ? Math.abs(startAngle - endAngle)
      : Math.abs(startAngle - endAngle) - sit - eit;

    if (innerArcAngle < 0 && cornerRadius === 0) {
      return `${path}L${cx},${cy}Z`;
    }

    path += roundTemplateLiteral`L${eilt.x},${eilt.y}
      A${innerCornerRadius},${innerCornerRadius},0,0,${+(sign < 0)},${eict.x},${eict.y}
      A${innerRadius},${innerRadius},0,${+(innerArcAngle > 180)},${+(sign > 0)},${sict.x},${sict.y}
      A${innerCornerRadius},${innerCornerRadius},0,0,${+(sign < 0)},${silt.x},${silt.y}Z`;
  } else {
    path += roundTemplateLiteral`L${cx},${cy}Z`;
  }

  return path;
};

/** What the Sector component draws. `undefined` when there is nothing to see. */
export const getSectorPathOf = ({
  cornerRadius,
  forceCornerRadius,
  cornerIsExternal,
  ...sector
}: GeometrySector & {
  cornerRadius: number | string | undefined;
  forceCornerRadius: boolean;
  cornerIsExternal: boolean;
}): string | undefined => {
  const { innerRadius, outerRadius, startAngle, endAngle } = sector;
  const isWellFormed = Object.values(sector).every(isWellBehavedNumber);
  if (!isWellFormed || outerRadius < innerRadius || startAngle === endAngle) {
    return undefined;
  }

  const deltaRadius = outerRadius - innerRadius;
  const cr = getPercentValue(cornerRadius, deltaRadius, 0, true);
  if (cr > 0 && Math.abs(startAngle - endAngle) < 360) {
    return getSectorWithCorner({
      ...sector,
      cornerRadius: Math.min(cr, deltaRadius / 2),
      forceCornerRadius,
      cornerIsExternal,
    });
  }
  return getSectorPath(sector);
};
