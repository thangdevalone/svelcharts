// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/types/BarSettings.ts

import type { MinPointSize } from '../../util/BarUtils.js';
import type { BaseCartesianGraphicalItemSettings } from '../graphicalItemsSlice.js';
import type { MaybeStackedGraphicalItem } from './StackedGraphicalItem.js';

export type BarSettings = BaseCartesianGraphicalItemSettings &
  MaybeStackedGraphicalItem & {
    type: 'bar';
    maxBarSize: number | undefined;
    minPointSize: MinPointSize;
    /**
     * When true, zero-dimension bars are not filtered out because the custom shape may still render something visible.
     */
    hasCustomShape: boolean;
    /**
     * Width of the stroke around each bar rectangle.
     * BarStack expands its clip path by half of the largest stroke width in the stack.
     */
    strokeWidth: number | string | undefined;
  };
