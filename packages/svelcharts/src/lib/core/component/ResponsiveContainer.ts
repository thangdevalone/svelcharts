// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/component/ResponsiveContainer.tsx (the parts that need no React)

import type { Percent } from '../util/types.js';

export interface Props {
  aspect?: number;
  width?: Percent | number;
  height?: Percent | number;
  minWidth?: string | number;
  minHeight?: string | number;
  initialDimension?: { width: number; height: number };
  maxHeight?: number;
  debounce?: number;
  onResize?: (width: number, height: number) => void;
}
