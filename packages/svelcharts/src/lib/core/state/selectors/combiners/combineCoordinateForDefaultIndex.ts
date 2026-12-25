// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/combiners/combineCoordinateForDefaultIndex.ts

import { polarToCartesian } from '../../../util/PolarUtils.js';
import type {
  ChartOffsetInternal,
  Coordinate,
  LayoutType,
  PolarCoordinate,
  PolarViewBoxRequired,
  TickItem,
} from '../../../util/types.js';
import type { TooltipIndex, TooltipPayloadConfiguration } from '../../tooltipSlice.js';

/** For charts that are not round. */
export const combineCartesianCoordinateForDefaultIndex = (
  width: number,
  height: number,
  layout: LayoutType,
  offset: ChartOffsetInternal,
  tooltipTicks: ReadonlyArray<TickItem> | undefined,
  defaultIndex: TooltipIndex | undefined,
  tooltipConfigurations: ReadonlyArray<TooltipPayloadConfiguration>,
): Coordinate | PolarCoordinate | undefined => {
  if (defaultIndex == null) {
    return undefined;
  }
  /*
   * With defaultIndex alone, we don't have enough information to decide _which_ of the multiple tooltips to display.
   * Maybe one day we could add new prop `activeGraphicalItemId` to the chart to help with that.
   * Until then, we choose the first one.
   */
  const firstConfiguration = tooltipConfigurations[0];
  const maybePosition = firstConfiguration?.getPosition(defaultIndex);
  if (maybePosition != null) {
    return maybePosition;
  }
  const tick = tooltipTicks?.[Number(defaultIndex)];
  if (!tick) {
    return undefined;
  }
  return layout === 'horizontal'
    ? { x: tick.coordinate, y: (offset.top + height) / 2 }
    : { x: (offset.left + width) / 2, y: tick.coordinate };
};

export const combineCoordinateForDefaultIndex = (
  width: number,
  height: number,
  layout: LayoutType,
  offset: ChartOffsetInternal,
  tooltipTicks: ReadonlyArray<TickItem> | undefined,
  defaultIndex: TooltipIndex | undefined,
  tooltipConfigurations: ReadonlyArray<TooltipPayloadConfiguration>,
  polarViewBox: PolarViewBoxRequired | undefined,
): Coordinate | PolarCoordinate | undefined => {
  const tick = tooltipTicks?.[Number(defaultIndex)];
  const isOwn = defaultIndex != null && tooltipConfigurations[0]?.getPosition(defaultIndex) != null;
  if (defaultIndex != null && tick && !isOwn && layout === 'radial' && polarViewBox) {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle } = polarViewBox;
    const radius = tick.coordinate;
    const angle = (startAngle + endAngle) / 2;
    return {
      ...polarToCartesian(cx, cy, outerRadius, angle),
      cx,
      cy,
      radius,
      angle,
      startAngle,
      endAngle,
      innerRadius,
      outerRadius,
      clockWise: false,
    };
  }
  if (defaultIndex != null && tick && !isOwn && layout === 'centric') {
    if (polarViewBox == null) {
      return undefined;
    }
    const { cx, cy, outerRadius } = polarViewBox;
    const angle = tick.coordinate;
    return {
      ...polarViewBox,
      ...polarToCartesian(cx, cy, outerRadius, angle),
      angle,
      radius: outerRadius,
    };
  }
  return combineCartesianCoordinateForDefaultIndex(
    width,
    height,
    layout,
    offset,
    tooltipTicks,
    defaultIndex,
    tooltipConfigurations,
  );
};
