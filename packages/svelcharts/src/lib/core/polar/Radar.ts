// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/Radar.tsx (the parts that need no React)

import last from 'es-toolkit/compat/last';
import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import type { AxisRange } from '../state/selectors/axisSelectors.js';
import { getValueByDataKey } from '../util/ChartUtils.js';
import { interpolate, isNullish } from '../util/DataUtils.js';
import { polarToCartesian } from '../util/PolarUtils.js';
import type { RechartsScale } from '../util/scale/RechartsScale.js';
import type { DataKey, PolarLayout } from '../util/types.js';

/**
 * @public
 */
export interface RadarPoint {
  x: number;
  y: number;
  cx?: number;
  cy?: number;
  angle: number;
  radius?: number;
  value?: number;
  payload?: any;
  name?: string | number;
}

export interface RadarProps<_DataPointType = any, _DataValueType = any> {
  dataKey: DataKey<any>;
}

export type RadiusAxisForRadar = { scale: RechartsScale };

export type AngleAxisForRadar = {
  scale: RechartsScale;
  type: 'number' | 'category';
  dataKey: DataKey<any> | undefined;
  cx: number;
  cy: number;
  range: AxisRange;
};

export type RadarComposedData = {
  points: RadarPoint[];
  baseLinePoints: RadarPoint[];
  isRange: boolean;
};

export function computeRadarPoints({
  radiusAxis,
  angleAxis,
  displayedData,
  dataKey,
  bandSize,
}: {
  radiusAxis: RadiusAxisForRadar;
  angleAxis: AngleAxisForRadar;
  displayedData: any[];
  dataKey: RadarProps['dataKey'];
  bandSize: number;
}): RadarComposedData {
  const { cx, cy } = angleAxis;
  let isRange = false;
  const points: RadarPoint[] = [];
  // scaleBand reverses the values it emits for a descending range, so only a descending range needs
  // the band offset that lands the first category on startAngle, same as angle axis ticks.
  const isDescending = angleAxis.range[0] > angleAxis.range[1];
  const angleBandSize = angleAxis.type !== 'number' && isDescending ? (bandSize ?? 0) : 0;

  displayedData.forEach((entry, i) => {
    const name = getValueByDataKey(entry, angleAxis.dataKey, i);
    const value = getValueByDataKey(entry, dataKey);
    const angle: number = (angleAxis.scale.map(name) ?? 0) + angleBandSize;
    const pointValue = Array.isArray(value) ? last(value) : value;
    // A missing value has no position: NaN coordinates make Polygon leave a gap there and Dot skip it.
    const radius: number = isNullish(pointValue) ? NaN : (radiusAxis.scale.map(pointValue) ?? 0);

    if (Array.isArray(value) && value.length >= 2) {
      isRange = true;
    }

    points.push({
      ...polarToCartesian(cx, cy, radius, angle),
      // getValueByDataKey does not validate the output type
      name,
      // getValueByDataKey does not validate the output type
      value,
      cx,
      cy,
      radius,
      angle,
      payload: entry,
    });
  });
  const baseLinePoints: RadarPoint[] = [];

  if (isRange) {
    points.forEach((point: RadarPoint) => {
      if (Array.isArray(point.value)) {
        const baseValue = point.value[0];
        const radius: number = isNullish(baseValue) ? NaN : (radiusAxis.scale.map(baseValue) ?? 0);

        baseLinePoints.push({
          ...point,
          radius,
          ...polarToCartesian(cx, cy, radius, point.angle),
        });
      } else {
        baseLinePoints.push(point);
      }
    });
  }

  return { points, isRange, baseLinePoints };
}

export const defaultRadarAnimateItems: AnimationInterpolateFn<RadarPoint, PolarLayout> = (
  items,
  animationElapsedTime,
) => {
  if (items == null) return [];
  if (animationElapsedTime === 1) {
    return items.flatMap((item) => (item.status === 'removed' ? [] : [item.next]));
  }
  return items.flatMap((item) => {
    if (item.status === 'removed') return [];
    if (item.status === 'matched') {
      return [
        {
          ...item.next,
          x: interpolate(item.prev.x, item.next.x, animationElapsedTime),
          y: interpolate(item.prev.y, item.next.y, animationElapsedTime),
        },
      ];
    }
    // added: animate from center
    return [
      {
        ...item.next,
        x: interpolate(item.next.cx, item.next.x, animationElapsedTime),
        y: interpolate(item.next.cy, item.next.y, animationElapsedTime),
      },
    ];
  });
};
