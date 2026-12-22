// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/GraphicalItemClipPath.tsx
import type { AxisPipeline } from './AxisPipeline.svelte.js';
import type { ChartState } from './ChartState.svelte.js';

export interface ClipRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const sorted = (range: readonly [number, number] | undefined): [number, number] => {
  const [a, b] = range ?? [0, 0];
  return a < b ? [a, b] : [b, a];
};

/** In a direction that is not clipped, the area reaches past the plot area on both sides. */
export interface ItemClipArea extends ClipRect {
  isXClipped: boolean;
  isYClipped: boolean;
}

/** Where a series may draw. `undefined` unless one of its axes lets data overflow, which has to be cut off. */
export function getItemClip(chart: ChartState, x: AxisPipeline, y: AxisPipeline): ItemClipArea | undefined {
  const [isXClipped, isYClipped] = [x.settings.allowDataOverflow, y.settings.allowDataOverflow];
  if (!isXClipped && !isYClipped) return undefined;
  const { x: left, y: top, width, height } = chart.plotArea;
  const [x0, x1] = isXClipped ? sorted(x.range) : [left - width / 2, left + width * 1.5];
  const [y0, y1] = isYClipped ? sorted(y.range) : [top - height / 2, top + height * 1.5];
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0, isXClipped, isYClipped };
}

function isInRange(start: number, size: number, from: number, length: number): boolean {
  if (size === 0) return start >= from && start <= from + length;
  return Math.max(start, start + size) > from && Math.min(start, start + size) < from + length;
}

/** Whether nothing of a shape is left to see, so that it needs no label. */
export function isClippedAway({ x, y, width, height }: ClipRect, area: ItemClipArea): boolean {
  return (
    (area.isXClipped && !isInRange(x, width, area.x, area.width)) ||
    (area.isYClipped && !isInRange(y, height, area.y, area.height))
  );
}
