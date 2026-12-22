// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/stacks/getStackSeriesIdentifier.ts

import type { MaybeStackedGraphicalItem } from '../../state/types/StackedGraphicalItem.js';
import type { StackSeriesIdentifier } from './stackTypes.js';

export function getStackSeriesIdentifier(graphicalItem: MaybeStackedGraphicalItem): StackSeriesIdentifier;

export function getStackSeriesIdentifier(graphicalItem: undefined): undefined;

export function getStackSeriesIdentifier(
  graphicalItem: MaybeStackedGraphicalItem | undefined,
): StackSeriesIdentifier | undefined;

/**
 * Returns identifier for stack series which is one individual graphical item in the stack.
 * @param graphicalItem - The graphical item representing the series in the stack.
 * @return The identifier for the series in the stack
 */
export function getStackSeriesIdentifier(
  graphicalItem: MaybeStackedGraphicalItem | undefined,
): StackSeriesIdentifier | undefined {
  return graphicalItem?.id;
}
