// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Trapezoid.tsx (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { SVGProps } from '../platform.js';
import { roundTemplateLiteral } from '../util/round.js';

interface TrapezoidProps {
  fill?: string | RechartsFill;
  className?: string;
  x?: number;
  y?: number;
  upperWidth?: number;
  lowerWidth?: number;
  height?: number;
}

/**
 * @public
 */
export type Props = Omit<SVGProps<SVGPathElement>, 'fill'> & TrapezoidProps;

export const getTrapezoidPath = (
  x: number,
  y: number,
  upperWidth: number,
  lowerWidth: number,
  height: number,
): string => {
  const widthGap = upperWidth - lowerWidth;
  let path;
  path = roundTemplateLiteral`M ${x},${y}`;
  path += roundTemplateLiteral`L ${x + upperWidth},${y}`;
  path += roundTemplateLiteral`L ${x + upperWidth - widthGap / 2},${y + height}`;
  path += roundTemplateLiteral`L ${x + upperWidth - widthGap / 2 - lowerWidth},${y + height}`;
  path += roundTemplateLiteral`L ${x},${y} Z`;
  return path;
};
