import type { combineDomainOfStackGroups, combineStackGroups } from '../core/state/selectors/axisSelectors.js';
import type { combineDisplayedStackedData } from '../core/state/selectors/combiners/combineDisplayedStackedData.js';
import type { AxisId } from '../core/state/cartesianAxisSlice.js';
import type { NumberDomain } from '../core/util/types.js';
import type { ReferenceSettings } from '../cartesian/reference.js';

/**
 * What axes can only need when a certain component is there. The component brings it along, so that a chart without it
 * is smaller.
 */
export const extras: {
  /** From series that can be stacked. */
  stacks?: {
    combineDisplayedStackedData: typeof combineDisplayedStackedData;
    combineStackGroups: typeof combineStackGroups;
    combineDomainOfStackGroups: typeof combineDomainOfStackGroups;
  };
  /** From lines, areas and dots at fixed values: the part of an axis that they need. */
  domainOfReferences?: (
    references: readonly ReferenceSettings[],
    kind: 'xAxis' | 'yAxis',
    id: AxisId,
  ) => NumberDomain | undefined;
} = {};
