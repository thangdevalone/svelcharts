// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/getTicks.ts

import type { CartesianAxisSettings, XAxisOrientation, YAxisOrientation } from '../state/cartesianAxisSlice.js';
import { getStringSize } from '../util/DOMUtils.js';
import { isNumber, mathSign } from '../util/DataUtils.js';
import { Global } from '../util/Global.js';
import {
  getAngledTickWidth,
  getNumberIntervalTicks,
  getTickBoundaries,
  isVisible,
  type GetTickSize,
} from '../util/TickUtils.js';
import type { TextMeasurer } from '../util/textMeasurer.js';
import type { CartesianTickItem, CartesianViewBoxRequired, Size } from '../util/types.js';
import { getEquidistantPreserveEndTicks, getEquidistantTicks } from './getEquidistantTicks.js';

export type Sign = 0 | 1 | -1;

const lowerBounds = (getTickSize: GetTickSize, tick: CartesianTickItem, index: number) =>
  getTickSize.atLeast?.map((getMinSize) => () => getMinSize(tick, index));

function getTicksEnd(
  sign: Sign,
  boundaries: { start: number; end: number },
  getTickSize: GetTickSize,
  ticks: ReadonlyArray<CartesianTickItem>,
  minTickGap: number,
): ReadonlyArray<CartesianTickItem> {
  const result = (ticks || []).slice();
  const len = result.length;

  const { start } = boundaries;
  let { end } = boundaries;

  for (let i = len - 1; i >= 0; i--) {
    const initialEntry = result[i];
    if (initialEntry == null) {
      continue;
    }
    let entry = initialEntry;
    let size: number | undefined;
    const getSize = () => {
      if (size === undefined) {
        size = getTickSize(initialEntry, i);
      }

      return size;
    };

    if (i === len - 1) {
      const gap = sign * (entry.coordinate + (sign * getSize()) / 2 - end);
      result[i] = entry = {
        ...entry,
        tickCoord: gap > 0 ? entry.coordinate - gap * sign : entry.coordinate,
      };
    } else {
      result[i] = entry = { ...entry, tickCoord: entry.coordinate };
    }

    if (entry.tickCoord != null) {
      const isShow = isVisible(sign, entry.tickCoord, getSize, start, end, lowerBounds(getTickSize, initialEntry, i));

      if (isShow) {
        end = entry.tickCoord - sign * (getSize() / 2 + minTickGap);
        result[i] = { ...entry, isShow: true };
      }
    }
  }

  return result;
}

function getTicksStart(
  sign: Sign,
  boundaries: { start: number; end: number },
  getTickSize: GetTickSize,
  ticks: ReadonlyArray<CartesianTickItem>,
  minTickGap: number,
  preserveEnd?: boolean,
): ReadonlyArray<CartesianTickItem> {
  // This method is mutating the array so clone is indeed necessary here
  const result: Array<CartesianTickItem> = (ticks || []).slice();
  const len = result.length;

  let { start, end } = boundaries;

  if (preserveEnd) {
    // Try to guarantee the tail to be displayed
    let tail = ticks[len - 1];
    if (tail != null) {
      const tailSize = getTickSize(tail, len - 1);
      const tailGap = sign * (tail.coordinate + (sign * tailSize) / 2 - end);
      result[len - 1] = tail = {
        ...tail,
        tickCoord: tailGap > 0 ? tail.coordinate - tailGap * sign : tail.coordinate,
      };

      if (tail.tickCoord != null) {
        const isTailShow = isVisible(sign, tail.tickCoord, () => tailSize, start, end);

        if (isTailShow) {
          end = tail.tickCoord - sign * (tailSize / 2 + minTickGap);
          result[len - 1] = { ...tail, isShow: true };
        }
      }
    }
  }

  const count = preserveEnd ? len - 1 : len;
  for (let i = 0; i < count; i++) {
    const initialEntry = result[i];
    if (initialEntry == null) {
      continue;
    }
    let entry = initialEntry;
    let size: number | undefined;
    const getSize = () => {
      if (size === undefined) {
        size = getTickSize(initialEntry, i);
      }

      return size;
    };

    if (i === 0) {
      const gap = sign * (entry.coordinate - (sign * getSize()) / 2 - start);
      result[i] = entry = {
        ...entry,
        tickCoord: gap < 0 ? entry.coordinate - gap * sign : entry.coordinate,
      };
    } else {
      result[i] = entry = { ...entry, tickCoord: entry.coordinate };
    }

    if (entry.tickCoord != null) {
      const isShow = isVisible(sign, entry.tickCoord, getSize, start, end, lowerBounds(getTickSize, initialEntry, i));

      if (isShow) {
        start = entry.tickCoord + sign * (getSize() / 2 + minTickGap);
        result[i] = { ...entry, isShow: true };
      }
    }
  }

  return result;
}

export type GetTicksInput = {
  angle?: number;
  interval: CartesianAxisSettings['interval'] | undefined;
  minTickGap: number;
  orientation: XAxisOrientation | YAxisOrientation;
  tick: CartesianAxisSettings['tick'];
  tickFormatter?: CartesianAxisSettings['tickFormatter'];
  ticks: ReadonlyArray<CartesianTickItem> | null;
  unit?: CartesianAxisSettings['unit'];
  viewBox: CartesianViewBoxRequired;
};

export function getTicks(
  props: GetTicksInput,
  fontSize?: string,
  letterSpacing?: string,
  /** Without one, text is measured as Recharts does it, and not at all on the server. */
  measurer?: TextMeasurer,
): ReadonlyArray<CartesianTickItem> {
  const { tick, ticks, viewBox, minTickGap, orientation, interval, tickFormatter, unit, angle } = props;

  if (!ticks || !ticks.length || !tick) {
    return [];
  }

  if (isNumber(interval) || (Global.isSsr && !measurer)) {
    return getNumberIntervalTicks(ticks, isNumber(interval) ? interval : 0) ?? [];
  }

  let candidates: ReadonlyArray<CartesianTickItem> = [];

  const sizeKey = orientation === 'top' || orientation === 'bottom' ? 'width' : 'height';
  const measure = (text: any): Size =>
    measurer ? measurer.size(String(text ?? '')) : getStringSize(text, { fontSize, letterSpacing });
  const unitSize: Size = unit && sizeKey === 'width' ? measure(unit) : { width: 0, height: 0 };

  const getText = (content: CartesianTickItem, index: number) =>
    typeof tickFormatter === 'function' ? tickFormatter(content.value, index) : content.value;

  const getTickSize: GetTickSize = (content, index) => {
    const value = getText(content, index);
    // Recharts only supports angles when sizeKey === 'width'
    return sizeKey === 'width' ? getAngledTickWidth(measure(value), unitSize, angle) : measure(value)[sizeKey];
  };

  if (measurer && sizeKey === 'width') {
    getTickSize.atLeast = [measurer.roughMinWidth, measurer.closeMinWidth].map((getMinWidth) => (content, index) => {
      const text = String(getText(content, index) ?? '');
      return getAngledTickWidth({ width: getMinWidth(text), height: measurer.lineHeight() }, unitSize, angle);
    });
  }

  const tick0 = ticks[0];
  const tick1 = ticks[1];
  const sign = ticks.length >= 2 && tick0 != null && tick1 != null ? mathSign(tick1.coordinate - tick0.coordinate) : 1;
  const boundaries = getTickBoundaries(viewBox, sign, sizeKey);

  if (interval === 'equidistantPreserveStart') {
    return getEquidistantTicks(sign, boundaries, getTickSize, ticks, minTickGap);
  }
  if (interval === 'equidistantPreserveEnd') {
    return getEquidistantPreserveEndTicks(sign, boundaries, getTickSize, ticks, minTickGap);
  }

  if (interval === 'preserveStart' || interval === 'preserveStartEnd') {
    candidates = getTicksStart(sign, boundaries, getTickSize, ticks, minTickGap, interval === 'preserveStartEnd');
  } else {
    candidates = getTicksEnd(sign, boundaries, getTickSize, ticks, minTickGap);
  }

  return candidates.filter((entry) => entry.isShow);
}
