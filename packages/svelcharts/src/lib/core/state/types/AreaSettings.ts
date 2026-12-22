// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/types/AreaSettings.ts

import type { BaseValue } from '../../cartesian/Area.js';
import type { DataKey } from '../../util/types.js';
import type { ChartData } from '../chartDataSlice.js';
import type { BaseCartesianGraphicalItemSettings } from '../graphicalItemsSlice.js';
import type { MaybeStackedGraphicalItem } from './StackedGraphicalItem.js';

export type AreaSettings = BaseCartesianGraphicalItemSettings &
  MaybeStackedGraphicalItem & {
    type: 'area';
    connectNulls: boolean;
    baseValue: BaseValue | undefined;
    dataKey: DataKey<any> | undefined;
    data: ChartData | undefined;
  };
