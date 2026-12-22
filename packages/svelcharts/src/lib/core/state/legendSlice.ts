// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/legendSlice.ts (the parts that need no React)

import type { CartesianPosition } from '../cartesian/getCartesianPosition.js';
import type { HorizontalAlignmentType, VerticalAlignmentType } from '../component/DefaultLegendContent.js';
import type { LegendItemSorter } from '../component/Legend.js';
import type { LayoutType } from '../util/types.js';

export type LegendSettings = {
  layout: LayoutType;
  align: HorizontalAlignmentType;
  verticalAlign: VerticalAlignmentType;
  itemSorter: LegendItemSorter | null;
  position?: CartesianPosition;
  offset?: number;
};
