// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Sector.tsx (the parts that need no React)

import type { RechartsFill } from '../fill/RechartsFill.js';
import type { SVGProps } from '../platform.js';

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
