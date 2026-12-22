// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Trapezoid.tsx (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { SVGProps } from '../platform.js';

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
