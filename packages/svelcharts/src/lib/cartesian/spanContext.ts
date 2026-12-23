import { getContext, setContext } from 'svelte';
import type { AnimationInterpolateFn } from '../core/animation/AnimatedItems.js';
import type { BarRectangleItem } from '../core/cartesian/Bar.js';
import type { TooltipRow } from '../core/state/tooltipSlice.js';
import type { CartesianLayout } from '../core/util/types.js';
import { interpolate } from '../core/util/DataUtils.js';
import type { ScaleFunction } from '../hooks.svelte.js';

const KEY = Symbol('svelcharts.span');

/** What a series that is drawn as a floating bar tells the Bar inside of it. */
export interface SpanContext {
  /** The tooltip shows several values of an entry. */
  rows: (entry: unknown) => TooltipRow[] | undefined;
}

export const setSpan = (context: SpanContext) => setContext(KEY, context);
/** `undefined` for a Bar of its own. The bars inside must not pass it on. */
export const getSpan = () => getContext<SpanContext | undefined>(KEY);

type Box = Pick<BarRectangleItem, 'x' | 'y' | 'width' | 'height'>;

/**
 * Finds the place of a value between both ends of a floating bar, on any scale. It follows the bar while that moves.
 * On a horizontal chart the bar starts at the larger value, on a vertical one at the smaller.
 */
export function placeInSpan(
  box: Box,
  isVertical: boolean,
  scale: ScaleFunction | undefined,
  low: number,
  high: number,
) {
  const [first, last] = isVertical ? [low, high] : [high, low];
  const [start, size] = isVertical ? [box.x, box.width] : [box.y, box.height];
  const from = scale?.(first) ?? 0;
  const length = (scale?.(last) ?? 0) - from;
  return (value: number) => start + (length === 0 ? 0 : (((scale?.(value) ?? from) - from) / length) * size);
}

/** Shapes open from their middle, move to new values, and close again. */
export const openFromMiddle: AnimationInterpolateFn<BarRectangleItem, CartesianLayout> = (items, progress, layout) =>
  (items ?? []).flatMap((item) => {
    if (item.status === 'matched') {
      const { prev, next } = item;
      return [
        {
          ...next,
          x: interpolate(prev.x, next.x, progress),
          y: interpolate(prev.y, next.y, progress),
          width: interpolate(prev.width, next.width, progress),
          height: interpolate(prev.height, next.height, progress),
        },
      ];
    }
    const isLeaving = item.status === 'removed';
    if (isLeaving && progress === 1) return [];
    const full = isLeaving ? item.prev : item.next;
    const share = isLeaving ? 1 - progress : progress;
    return layout === 'vertical'
      ? [{ ...full, x: full.x + (full.width * (1 - share)) / 2, width: full.width * share }]
      : [{ ...full, y: full.y + (full.height * (1 - share)) / 2, height: full.height * share }];
  });
