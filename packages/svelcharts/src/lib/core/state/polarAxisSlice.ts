// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/polarAxisSlice.ts (the parts that need no React)

import type { BaseCartesianAxis, TicksSettings } from './cartesianAxisSlice.js';

export type RadiusAxisSettings = BaseCartesianAxis & TicksSettings;

export type AngleAxisSettings = BaseCartesianAxis & TicksSettings;
