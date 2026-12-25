// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/Pie.tsx (the parts that need no React)

import { get } from '../util/get.js';
import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import { isDataAttribute, isSvgElementPropKey } from '../util/svgPropertiesNoEvents.js';
import type { TooltipTriggerInfo } from '../context/tooltipContext.js';
import { readEntryFill } from '../fill/fillDefinitions.js';
import type { ReactElement } from '../platform.js';
import type { ChartData } from '../state/chartDataSlice.js';
import type { TooltipPayload } from '../state/tooltipSlice.js';
import type { PiePresentationProps, PieSettings } from '../state/types/PieSettings.js';
import { getValueByDataKey } from '../util/ChartUtils.js';
import { getPercentValue, interpolate, isNumber, mathSign } from '../util/DataUtils.js';
import { getMaxRadius, polarToCartesian } from '../util/PolarUtils.js';
import type { ChartOffsetInternal, DataKey, GeometrySector, PolarLayout } from '../util/types.js';

export type PieSectorData = GeometrySector &
  TooltipTriggerInfo & {
    dataKey?: DataKey<any>;
    midAngle?: number;
    middleRadius?: number;
    name?: string | number;
    paddingAngle?: number;
    payload?: any;
    percent?: number;
    value: number;
  };

/**
 * We spread the data object into the sector data item,
 * so we can't really know what is going to be inside.
 *
 * This type represents our best effort, but it all depends on the input data
 * and what is inside of it.
 *
 * https://github.com/recharts/recharts/issues/6380
 * https://github.com/recharts/recharts/discussions/6375
 * @public
 */
export type PieSectorDataItem = PiePresentationProps &
  PieCoordinate &
  PieSectorData & {
    cornerRadius: number | undefined;
  };

type RealPieData = Record<string, unknown>;

export type PieCoordinate = {
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  maxRadius: number;
};

const getOuterRadius = (
  dataPoint: any,
  outerRadius: number | string | ((element: any) => number | string),
  maxPieRadius: number,
) => {
  if (typeof outerRadius === 'function') {
    return getPercentValue(outerRadius(dataPoint), maxPieRadius, maxPieRadius * 0.8);
  }
  return getPercentValue(outerRadius, maxPieRadius, maxPieRadius * 0.8);
};

const parseCoordinateOfPie = (pieSettings: PieSettings, offset: ChartOffsetInternal, dataPoint: any): PieCoordinate => {
  const { top, left, width, height } = offset;
  const maxPieRadius = pieSettings.maxRadius ?? getMaxRadius(width, height);
  const cx = left + getPercentValue(pieSettings.cx, width, width / 2);
  const cy = top + getPercentValue(pieSettings.cy, height, height / 2);
  const innerRadius = getPercentValue(pieSettings.innerRadius, maxPieRadius, 0);

  const outerRadius = getOuterRadius(dataPoint, pieSettings.outerRadius, maxPieRadius);

  const maxRadius = pieSettings.maxRadius ?? Math.sqrt(width * width + height * height) / 2;

  return { cx, cy, innerRadius, outerRadius, maxRadius };
};

const parseDeltaAngle = (startAngle: number, endAngle: number) => {
  const sign = mathSign(endAngle - startAngle);
  const deltaAngle = Math.min(Math.abs(endAngle - startAngle), 360);

  return sign * deltaAngle;
};

// getValueByDataKey returns null as-is (the default applies only to undefined), so treat it like 0.
// See: https://github.com/recharts/recharts/issues/7965
function isNonZeroNumber(value: unknown): value is number {
  return isNumber(value) && value !== 0;
}

export function computePieSectors({
  pieSettings,
  displayedData,
  cells,
  offset,
}: {
  pieSettings: PieSettings;
  displayedData: ChartData;
  cells: ReadonlyArray<ReactElement> | undefined;
  offset: ChartOffsetInternal;
}): ReadonlyArray<PieSectorDataItem> | undefined {
  const { cornerRadius, startAngle, endAngle, dataKey, nameKey, tooltipType } = pieSettings;
  const minAngle = Math.abs(pieSettings.minAngle);
  const deltaAngle = parseDeltaAngle(startAngle, endAngle);
  const absDeltaAngle = Math.abs(deltaAngle);
  const notZeroItemCount = displayedData.filter((entry) =>
    isNonZeroNumber(getValueByDataKey(entry, dataKey, 0)),
  ).length;
  const paddingAngle = notZeroItemCount <= 1 ? 0 : (pieSettings.paddingAngle ?? 0);

  const firstNonZeroIndex = displayedData.findIndex((entry) => isNonZeroNumber(getValueByDataKey(entry, dataKey, 0)));
  const totalPaddingAngle = (absDeltaAngle >= 360 ? notZeroItemCount : notZeroItemCount - 1) * paddingAngle;

  const sum = displayedData.reduce((result: number, entry: any) => {
    const val = getValueByDataKey(entry, dataKey, 0);
    return result + (isNumber(val) ? val : 0);
  }, 0);

  // Only apply minAngle redistribution when at least one non-zero segment's
  // natural angle falls below the minAngle threshold. Otherwise, minAngle
  // unnecessarily shifts all segments even when none need the boost.
  // See: https://github.com/recharts/recharts/issues/6814
  const needsMinAngleAdjustment =
    minAngle > 0 &&
    sum > 0 &&
    displayedData.some((entry) => {
      const val = getValueByDataKey(entry, dataKey, 0);
      const percent = (isNumber(val) ? val : 0) / sum;
      return isNonZeroNumber(val) && percent * absDeltaAngle < minAngle;
    });
  const effectiveMinAngle = needsMinAngleAdjustment ? minAngle : 0;

  const realTotalAngle = absDeltaAngle - notZeroItemCount * effectiveMinAngle - totalPaddingAngle;
  let sectors;

  if (sum > 0) {
    let prev: PieSectorDataItem;
    sectors = displayedData.map((entry: unknown, i: number) => {
      const val: number = getValueByDataKey(entry, dataKey, 0);
      const name: string = getValueByDataKey(entry, nameKey, i);
      const coordinate: PieCoordinate = parseCoordinateOfPie(pieSettings, offset, entry);
      const percent = (isNumber(val) ? val : 0) / sum;
      let tempStartAngle;

      // @ts-expect-error can't spread unknown
      const entryWithCellInfo: RealPieData = { ...entry, ...(cells && cells[i] && cells[i].props) };
      // `id` from a data entry is never spread on rendered elements to avoid duplicate DOM ids.
      // The raw entry, id included, stays available through `payload`.
      const entryWithoutId = { ...entryWithCellInfo };
      delete entryWithoutId.id;
      const entryFill = readEntryFill(entryWithCellInfo);
      const sectorColor = entryFill.color ?? pieSettings.fill;

      // Leading zero values take no space, so the first visible sector gets no padding in front of it.
      const isFirstAfterLeadingZeros = i > 0 && i === firstNonZeroIndex;
      const hasPadding = isNonZeroNumber(val) && !isFirstAfterLeadingZeros;

      if (i) {
        tempStartAngle = prev.endAngle + mathSign(deltaAngle) * paddingAngle * (hasPadding ? 1 : 0);
      } else {
        tempStartAngle = startAngle;
      }

      const tempEndAngle =
        tempStartAngle +
        mathSign(deltaAngle) * ((isNonZeroNumber(val) ? effectiveMinAngle : 0) + percent * realTotalAngle);
      const midAngle = (tempStartAngle + tempEndAngle) / 2;
      const middleRadius = (coordinate.innerRadius + coordinate.outerRadius) / 2;

      const tooltipPayload: TooltipPayload = [
        {
          name,
          value: val,
          payload: entryWithCellInfo,
          dataKey,
          type: tooltipType,
          color: sectorColor,
          fill: sectorColor,
          graphicalItemId: pieSettings.id,
        },
      ];
      const tooltipPosition = polarToCartesian(coordinate.cx, coordinate.cy, middleRadius, midAngle);

      prev = {
        ...pieSettings.presentationProps,
        percent,
        cornerRadius: typeof cornerRadius === 'string' ? parseFloat(cornerRadius) : cornerRadius,
        name,
        tooltipPayload,
        midAngle,
        middleRadius,
        tooltipPosition,
        ...entryWithoutId,
        // a fill object from the data paints the sector later; the sector itself keeps its base color
        ...(entryFill.fillObject == null ? undefined : { fill: sectorColor }),
        ...coordinate,
        value: val,
        dataKey,
        startAngle: tempStartAngle,
        endAngle: tempEndAngle,
        payload: entryWithCellInfo,
        paddingAngle: hasPadding ? mathSign(deltaAngle) * paddingAngle : 0,
      };
      return prev;
    });
  }
  return sectors;
}

/**
 * Properties needed by custom label renderers that happen to share their names with SVG
 * attributes. Everything else that is a valid SVG property must not leak from a data entry
 * onto the label line or the label text: labels keep the entry color only.
 * https://github.com/recharts/recharts/issues/7974
 */
const LABEL_GEOMETRY_PROP_KEYS = new Set(['cx', 'cy', 'r', 'name']);

export function filterEntryPropsForLabels<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) {
      continue;
    }
    if (key === 'id' || isDataAttribute(key)) {
      continue;
    }
    if (isSvgElementPropKey(key) && !LABEL_GEOMETRY_PROP_KEYS.has(key)) {
      continue;
    }
    result[key] = obj[key];
  }
  return result;
}

export const getPieLabelAnchor = (x: number, cx: number) => {
  if (x > cx) {
    return 'start';
  }
  if (x < cx) {
    return 'end';
  }

  return 'middle';
};

export const defaultPieAnimateItems: AnimationInterpolateFn<PieSectorDataItem, PolarLayout> = (
  items,
  animationElapsedTime,
) => {
  if (items == null) return [];
  const stepData: PieSectorDataItem[] = [];
  const firstNonRemoved = items.find((item) => item.status !== 'removed');
  let curAngle: number = firstNonRemoved ? firstNonRemoved.next.startAngle : 0;

  items.forEach((item, index) => {
    if (item.status === 'removed') return;

    if (item.status === 'matched') {
      /*
       * The padding angle can itself change between prev and next (for example when a segment's
       * value crosses zero, its padding drops to 0). Interpolate it the same way as the arc angle
       * itself, otherwise the gap snaps to its final value on the very first animation frame,
       * throwing off every angle computed afterwards, including the closing gap of the last sector.
       */
      const paddingAngle =
        index > 0
          ? interpolate(
              Number(get(item.prev, 'paddingAngle', 0)),
              Number(get(item.next, 'paddingAngle', 0)),
              animationElapsedTime,
            )
          : 0;
      const angle = interpolate(
        item.prev.endAngle - item.prev.startAngle,
        item.next.endAngle - item.next.startAngle,
        animationElapsedTime,
      );
      const latest = { ...item.next, startAngle: curAngle + paddingAngle, endAngle: curAngle + angle + paddingAngle };
      stepData.push(latest);
      curAngle = latest.endAngle;
    } else {
      // added
      const paddingAngle = index > 0 ? get(item.next, 'paddingAngle', 0) : 0;
      const deltaAngle = interpolate(0, item.next.endAngle - item.next.startAngle, animationElapsedTime);
      const latest = {
        ...item.next,
        startAngle: curAngle + paddingAngle,
        endAngle: curAngle + deltaAngle + paddingAngle,
      };
      stepData.push(latest);
      curAngle = latest.endAngle;
    }
  });
  return stepData;
};
