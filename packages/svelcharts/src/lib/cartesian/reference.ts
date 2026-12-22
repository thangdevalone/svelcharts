import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import type {
  ReferenceAreaSettings,
  ReferenceDotSettings,
  ReferenceLineSettings,
} from '../core/state/referenceElementsSlice.js';
import type { IfOverflow } from '../core/util/IfOverflow.js';

/** What the axes have to know about lines, areas and dots at fixed values. */
export type ReferenceSettings =
  | ({ element: 'line' } & ReferenceLineSettings)
  | ({ element: 'area' } & ReferenceAreaSettings)
  | ({ element: 'dot' } & ReferenceDotSettings);

export interface ReferenceProps {
  xAxisId?: AxisId;
  yAxisId?: AxisId;
  /**
   * What happens outside of the range of the axes: `'discard'` draws nothing, `'hidden'` cuts off what is outside,
   * `'visible'` draws it anyway, and `'extendDomain'` makes the axis longer.
   */
  ifOverflow?: IfOverflow;
  zIndex?: number;
}
