// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/cartesian/ReferenceLine.tsx (the parts that need no React)

import type { AxisId, XAxisOrientation, YAxisOrientation } from '../state/cartesianAxisSlice.js';
import { isNumOrStr } from '../util/DataUtils.js';
import type { IfOverflow } from '../util/IfOverflow.js';
import { isWellBehavedNumber } from '../util/isWellBehavedNumber.js';
import type { RequiresDefaultProps } from '../util/resolveDefaultProps.js';
import { type CartesianScaleHelper, CartesianScaleHelperImpl } from '../util/scale/CartesianScaleHelper.js';
import type { BandPosition, RechartsScale } from '../util/scale/RechartsScale.js';
import type { CartesianViewBoxRequired, Coordinate } from '../util/types.js';
import { DefaultZIndexes } from '../zIndex/DefaultZIndexes.js';

/**
 * Single point that defines one end of a segment.
 * These coordinates are in data space, meaning that you should provide
 * values that correspond to the data domain of the axes.
 * So you would provide a value of `Page A` to indicate the data value `Page A`
 * and then recharts will convert that to pixels.
 *
 * Likewise for numbers. If your x-axis goes from 0 to 100,
 * and you want the line to end at 50, you would provide `50` here.
 *
 * @inline
 * @public
 */
export type ReferenceLineSegment = readonly [
  {
    x?: number | string;
    y?: number | string;
  },
  {
    x?: number | string;
    y?: number | string;
  },
];

export interface Props {
  x?: number | string;
  y?: number | string;
  segment?: ReferenceLineSegment;
  position?: BandPosition;
  ifOverflow?: IfOverflow;
  orientation?: XAxisOrientation | YAxisOrientation;
  xAxisId?: AxisId;
  yAxisId?: AxisId;
  label?: unknown;
  zIndex?: number;
}

type EndPointsPropsSubset = Pick<PropsWithDefaults, 'y' | 'x' | 'segment' | 'ifOverflow'>;

const getHorizontalLineEndPoints = (
  yCoord: number | string,
  ifOverflow: IfOverflow,
  position: Props['position'],
  yAxisOrientation: Props['orientation'],
  yAxisScale: RechartsScale,
  viewBox: CartesianViewBoxRequired,
): ReadonlyArray<Coordinate> | null => {
  const { x, width } = viewBox;
  const coord = yAxisScale.map(yCoord, { position });
  // don't render the line if the scale can't compute a result that makes sense
  if (!isWellBehavedNumber(coord)) {
    return null;
  }

  if (ifOverflow === 'discard' && !yAxisScale.isInRange(coord)) {
    return null;
  }

  const points = [
    { x: x + width, y: coord },
    { x, y: coord },
  ];
  return yAxisOrientation === 'left' ? points.reverse() : points;
};

const getVerticalLineEndPoints = (
  xCoord: number | string,
  ifOverflow: IfOverflow,
  position: Props['position'],
  xAxisOrientation: Props['orientation'],
  xAxisScale: RechartsScale,
  viewBox: CartesianViewBoxRequired,
): ReadonlyArray<Coordinate> | null => {
  const { y, height } = viewBox;
  const coord = xAxisScale.map(xCoord, { position });
  // don't render the line if the scale can't compute a result that makes sense
  if (!isWellBehavedNumber(coord)) {
    return null;
  }

  if (ifOverflow === 'discard' && !xAxisScale.isInRange(coord)) {
    return null;
  }

  const points = [
    { x: coord, y: y + height },
    { x: coord, y },
  ];
  return xAxisOrientation === 'top' ? points.reverse() : points;
};

const getSegmentLineEndPoints = (
  segment: ReferenceLineSegment,
  ifOverflow: IfOverflow,
  position: Props['position'],
  scales: CartesianScaleHelper,
): ReadonlyArray<Coordinate> | null => {
  const points: [Coordinate, Coordinate] = [
    scales.mapWithFallback(segment[0], { position, fallback: 'rangeMin' }),
    scales.mapWithFallback(segment[1], { position, fallback: 'rangeMax' }),
  ];

  if (ifOverflow === 'discard' && points.some((p) => !scales.isInRange(p))) {
    return null;
  }

  return points;
};

export const getEndPoints = (
  xAxisScale: RechartsScale,
  yAxisScale: RechartsScale,
  viewBox: CartesianViewBoxRequired,
  position: Props['position'],
  xAxisOrientation: Props['orientation'],
  yAxisOrientation: Props['orientation'],
  props: EndPointsPropsSubset,
): ReadonlyArray<Coordinate> | null => {
  const { x: xCoord, y: yCoord, segment, ifOverflow } = props;
  const isFixedX = isNumOrStr(xCoord);
  const isFixedY = isNumOrStr(yCoord);

  if (isFixedY) {
    return getHorizontalLineEndPoints(yCoord, ifOverflow, position, yAxisOrientation, yAxisScale, viewBox);
  }
  if (isFixedX) {
    return getVerticalLineEndPoints(xCoord, ifOverflow, position, xAxisOrientation, xAxisScale, viewBox);
  }
  if (segment != null && segment.length === 2) {
    // don't render the segment if the scale can't compute a result that makes sense
    const isOffAxis = (value: number | string | undefined, scale: RechartsScale): boolean =>
      value != null && !isWellBehavedNumber(scale.map(value, { position }));
    if (segment.some((end) => isOffAxis(end.x, xAxisScale) || isOffAxis(end.y, yAxisScale))) {
      return null;
    }
    return getSegmentLineEndPoints(
      segment,
      ifOverflow,
      position,
      new CartesianScaleHelperImpl({ x: xAxisScale, y: yAxisScale }),
    );
  }

  return null;
};

export const referenceLineDefaultProps = {
  ifOverflow: 'discard',
  xAxisId: 0,
  yAxisId: 0,
  label: false,
  position: 'middle',
  zIndex: DefaultZIndexes.line,
} as const satisfies Partial<Props>;

type PropsWithDefaults = RequiresDefaultProps<Props, typeof referenceLineDefaultProps>;
