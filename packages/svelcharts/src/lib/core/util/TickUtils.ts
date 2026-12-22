// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/util/TickUtils.ts

import { getAngledRectangleWidth } from './CartesianUtils.js';
import { getEveryNth } from './getEveryNth.js';
import type { CartesianTickItem, CartesianViewBoxRequired, Size } from './types.js';

export function getAngledTickWidth(contentSize: Size, unitSize: Size, angle: number | undefined) {
  const size = { width: contentSize.width + unitSize.width, height: contentSize.height + unitSize.height };

  return getAngledRectangleWidth(size, angle);
}

export function getTickBoundaries(viewBox: CartesianViewBoxRequired, sign: number, sizeKey: string) {
  const isWidth = sizeKey === 'width';
  const { x, y, width, height } = viewBox;
  if (sign === 1) {
    return {
      start: isWidth ? x : y,
      end: isWidth ? x + width : y + height,
    };
  }
  return {
    start: isWidth ? x + width : y + height,
    end: isWidth ? x : y,
  };
}

/**
 * Measures a tick label. `atLeast` is an addition to Recharts: cheap sizes that the label is certain to reach, the
 * cheapest first. A label that does not fit even then needs no measuring, which saves thousands of layout reads on an
 * axis with many ticks and cannot change the result.
 */
export interface GetTickSize {
  (tick: CartesianTickItem, index: number): number;
  atLeast?: ReadonlyArray<(tick: CartesianTickItem, index: number) => number>;
}

export function isVisible(
  sign: number,
  tickPosition: number,
  getSize: () => number,
  start: number,
  end: number,
  atLeast?: Iterable<() => number>,
): boolean {
  /* Since getSize() is expensive (it reads the ticks' size from the DOM), we do this check first to avoid calculating
   * the tick's size. */
  if (sign * tickPosition < sign * start || sign * tickPosition > sign * end) {
    return false;
  }

  const fits = (size: number) =>
    sign * (tickPosition - (sign * size) / 2 - start) >= 0 && sign * (tickPosition + (sign * size) / 2 - end) <= 0;

  if (atLeast) {
    for (const getMinSize of atLeast) {
      if (!fits(getMinSize())) return false;
    }
  }
  return fits(getSize());
}

export function getNumberIntervalTicks(
  ticks: ReadonlyArray<CartesianTickItem>,
  interval: number,
): ReadonlyArray<CartesianTickItem> | undefined {
  return getEveryNth(ticks, interval + 1);
}
