// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/types/RadialBarSettings.ts

import type { BasePolarGraphicalItemSettings } from '../graphicalItemsSlice.js';
import type { MaybeStackedGraphicalItem } from './StackedGraphicalItem.js';

export interface RadialBarSettings extends BasePolarGraphicalItemSettings, MaybeStackedGraphicalItem {
  type: 'radialBar';
  minAngle: number;
  minPointSize: number;
  maxBarSize: number | undefined;
}
