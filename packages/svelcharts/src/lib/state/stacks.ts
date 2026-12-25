import { combineDomainOfStackGroups, combineStackGroups } from '../core/state/selectors/axisSelectors.js';
import { combineDisplayedStackedData } from '../core/state/selectors/combiners/combineDisplayedStackedData.js';
import { extras } from './extras.js';

/** Every series that takes a `stackId` calls this. */
export function enableStacks() {
  extras.stacks = { combineDisplayedStackedData, combineStackGroups, combineDomainOfStackGroups };
}
