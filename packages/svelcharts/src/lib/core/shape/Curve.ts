// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/shape/Curve.tsx (the parts that need no React)

import type { CurveFactory } from 'd3-shape';
import { isNumber } from '../util/DataUtils.js';
import { isWellBehavedNumber } from '../util/isWellBehavedNumber.js';
import type { Coordinate, LayoutType, NullableCoordinate } from '../util/types.js';
import { drawCurve } from './path.js';

/**
 * @inline
 * @public
 */
export type CurveType =
  | 'basis'
  | 'basisClosed'
  | 'basisOpen'
  | 'bumpX'
  | 'bumpY'
  | 'bump'
  | 'linear'
  | 'linearClosed'
  | 'natural'
  | 'monotoneX'
  | 'monotoneY'
  | 'monotone'
  | 'step'
  | 'stepBefore'
  | 'stepAfter'
  | CurveFactory;

/**
 * @inline
 * @public
 */
export type BaseLineType = number | ReadonlyArray<NullableCoordinate>;

const defined = (p: NullableCoordinate): p is Coordinate => isWellBehavedNumber(p.x) && isWellBehavedNumber(p.y);

/** `monotone` and `bump` go along the axis of the chart. */
const getCurve = (type: CurveType, layout: LayoutType | undefined) =>
  (type === 'monotone' || type === 'bump') && layout ? `${type}${layout === 'vertical' ? 'Y' : 'X'}` : type;

export interface Props {
  type?: CurveType;
  points?: ReadonlyArray<NullableCoordinate>;
  baseLine?: BaseLineType;
  layout?: LayoutType;
  connectNulls?: boolean;
}

type GetPathProps = Pick<Props, 'type' | 'points' | 'baseLine' | 'layout' | 'connectNulls'>;

export const defaultCurveProps = {
  connectNulls: false,
  type: 'linear',
} as const satisfies Partial<Props>;

/**
 * Calculate the path of curve. Returns null if points is an empty array.
 * @return path or null
 */
export const getPath = ({
  type = defaultCurveProps.type,
  points = [],
  baseLine,
  layout,
  connectNulls = defaultCurveProps.connectNulls,
}: GetPathProps): string | null => {
  const isVertical = layout === 'vertical';
  /** The other edge of an area. */
  const baseOf = Array.isArray(baseLine)
    ? (point: Coordinate, i: number) => {
        const base: NullableCoordinate | undefined = baseLine[i];
        if (!base || !defined(base)) return undefined;
        return isVertical ? ([base.x, point.y] as const) : ([point.x, base.y] as const);
      }
    : isNumber(baseLine)
      ? ({ x, y }: Coordinate) => (isVertical ? ([baseLine, y] as const) : ([x, baseLine] as const))
      : undefined;

  const curve = getCurve(type, layout);
  let path = '';
  let line: Array<readonly [number, number]> = [];
  let base: Array<readonly [number, number]> = [];
  const finish = () => {
    if (line.length > 0) path += drawCurve(curve, line, baseOf && base);
    line = [];
    base = [];
  };
  points.forEach((point, i) => {
    const other = defined(point) ? baseOf?.(point, i) : undefined;
    if (defined(point) && (other || !baseOf)) {
      line.push([point.x, point.y]);
      if (other) base.push(other);
    } else if (!connectNulls) {
      finish();
    }
  });
  finish();
  return path || null;
};
