// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/areaSelectors.ts (the parts that need no React)

import type { NullableCoordinate } from '../../util/types.js';

/**
 * @public
 */
export interface AreaPointItem extends NullableCoordinate {
  x: number | null;
  y: number | null;
  value?: ReadonlyArray<unknown>;
  payload?: any;
}

export type ComputedArea = {
  points: ReadonlyArray<AreaPointItem>;
  baseLine: number | ReadonlyArray<AreaPointItem>;
  isRange: boolean;
};
