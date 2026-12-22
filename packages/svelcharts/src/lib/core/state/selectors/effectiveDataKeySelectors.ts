// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/effectiveDataKeySelectors.ts (the parts that need no React)

import type { DataKey, LayoutType } from '../../util/types.js';
import type { AllAxisTypes } from './selectTooltipAxisType.js';

/**
 * Value axis is the axis where graphical items display their value,
 * as opposed to the categorical axis where they display the category (or name, or index).
 *
 * The chart layout alone decides which axis that is.
 * The axis `type` prop has no say in this: an axis in the value position is the value axis
 * even if it has `type="category"`, and the other axis is not, even if it has `type="number"`.
 *
 * @param layout chart layout
 * @param axisType kind of the axis
 * @returns true if graphical items in this layout show their value on this axis
 */
export function isValueAxis(layout: LayoutType | undefined, axisType: AllAxisTypes): boolean {
  return (
    (layout === 'horizontal' && axisType === 'yAxis') ||
    (layout === 'vertical' && axisType === 'xAxis') ||
    (layout === 'centric' && axisType === 'radiusAxis') ||
    (layout === 'radial' && axisType === 'angleAxis')
  );
}

/**
 * Decides which dataKey reads the value of a graphical item on the given axis.
 *
 * On the value axis the graphical item wins, and the axis is the fallback.
 * On all other axes the axis wins, and the graphical item is the fallback.
 *
 * @param itemDataKey dataKey of the graphical item
 * @param axisDataKey dataKey of the axis
 * @param layout chart layout
 * @param axisType kind of the axis
 * @returns dataKey to use when reading the item value on this axis
 */
export function getDataKeyOnAxis(
  itemDataKey: DataKey<any> | undefined,
  axisDataKey: DataKey<any> | undefined,
  layout: LayoutType | undefined,
  axisType: AllAxisTypes,
): DataKey<any> | undefined {
  if (isValueAxis(layout, axisType)) {
    return itemDataKey ?? axisDataKey;
  }
  return axisDataKey ?? itemDataKey;
}
