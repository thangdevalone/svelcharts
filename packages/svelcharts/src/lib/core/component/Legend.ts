// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/Legend.tsx (the parts that need no React)

import type { CartesianPosition } from '../cartesian/getCartesianPosition.js';
import type { LegendPayload } from './DefaultLegendContent.js';

export type LegendItemSorter = 'value' | 'dataKey' | ((item: LegendPayload) => number | string);

export interface Props {
  position?: CartesianPosition;
  offset?: number;
}
