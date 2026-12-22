// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/combiners/combineInverseScaleFunction.ts

import type { InverseScaleFunction } from '../../../hooks.js';
import type { CustomScaleDefinition } from '../../../util/scale/CustomScaleDefinition.js';
import { createCategoricalInverse } from '../../../util/scale/createCategoricalInverse.js';

export function combineInverseScaleFunction(
  configuredScale: CustomScaleDefinition | undefined,
): InverseScaleFunction | undefined {
  if (configuredScale == null) {
    return undefined;
  }
  if ('invert' in configuredScale && typeof configuredScale.invert === 'function') {
    return configuredScale.invert.bind(configuredScale);
  }
  return createCategoricalInverse(configuredScale, undefined);
}
