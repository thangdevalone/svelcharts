// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/types/ScatterSettings.ts

import type { TooltipType } from '../../component/DefaultTooltipContent.js';
import type { DataKey } from '../../util/types.js';
import type { ChartData } from '../chartDataSlice.js';
import type { BaseCartesianGraphicalItemSettings } from '../graphicalItemsSlice.js';

export type ScatterSettings = BaseCartesianGraphicalItemSettings & {
  type: 'scatter';
  data: ChartData | undefined;
  dataKey: DataKey<any> | undefined;
  tooltipType: TooltipType | undefined;
  name: string | number | undefined;
};
