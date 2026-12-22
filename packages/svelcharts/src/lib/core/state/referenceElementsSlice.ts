// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/referenceElementsSlice.ts (the parts that need no React)

import type { ReferenceLineSegment } from '../cartesian/ReferenceLine.js';
import type { IfOverflow } from '../util/IfOverflow.js';
import type { AxisId } from './cartesianAxisSlice.js';

export type ReferenceElementSettings = {
  yAxisId: AxisId;
  xAxisId: AxisId;
  ifOverflow: IfOverflow;
};

export type ReferenceDotSettings = ReferenceElementSettings & {
  x: unknown;
  y: unknown;
  r: number;
};

export type ReferenceAreaSettings = ReferenceElementSettings & {
  x1: unknown;
  x2: unknown;
  y1: unknown;
  y2: unknown;
};

export type ReferenceLineSettings = ReferenceElementSettings & {
  x: unknown;
  y: unknown;
  segment: ReferenceLineSegment | undefined;
};
