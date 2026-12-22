// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/state/selectors/polarAxisSelectors.ts and polarScaleSelectors.ts (the parts that need no React)

import { getPercentValue } from '../../util/DataUtils.js';
import { getMaxRadius } from '../../util/PolarUtils.js';
import type {
  AxisDomainTypeInput,
  CartesianTickItem,
  ChartOffsetInternal,
  PolarViewBoxRequired,
} from '../../util/types.js';
import type { AngleAxisSettings, RadiusAxisSettings } from '../polarAxisSlice.js';

export const implicitAngleAxis: Omit<AngleAxisSettings, 'type'> & { type: AxisDomainTypeInput } = {
  allowDataOverflow: false,
  allowDecimals: false,
  allowDuplicatedCategory: false, // PolarAngleAxis has it set to true but the actual axis rendering ignores the prop
  dataKey: undefined,
  domain: undefined,
  id: 0,
  includeHidden: false,
  name: undefined,
  reversed: false,
  scale: 'auto',
  tick: true,
  tickCount: undefined,
  ticks: undefined,
  type: 'auto',
  unit: undefined,
  niceTicks: 'auto',
};

export const implicitRadiusAxis: Omit<RadiusAxisSettings, 'type'> & { type: AxisDomainTypeInput } = {
  allowDataOverflow: false,
  allowDecimals: false,
  allowDuplicatedCategory: true,
  dataKey: undefined,
  domain: undefined,
  id: 0,
  includeHidden: false,
  name: undefined,
  reversed: false,
  scale: 'auto',
  tick: true,
  tickCount: 5,
  ticks: undefined,
  type: 'auto',
  unit: undefined,
  niceTicks: 'auto',
};

export interface PolarChartOptions {
  cx: number | string;
  cy: number | string;
  startAngle: number;
  endAngle: number;
  innerRadius: number | string;
  outerRadius: number | string;
}

export const combinePolarViewBox = (
  polarOptions: PolarChartOptions,
  width: number,
  height: number,
  offset: ChartOffsetInternal,
): PolarViewBoxRequired => {
  const { cx, cy, startAngle, endAngle } = polarOptions;
  const maxRadius = getMaxRadius(width, height, offset);
  return {
    cx: getPercentValue(cx, width, width / 2),
    cy: getPercentValue(cy, height, height / 2),
    innerRadius: getPercentValue(polarOptions.innerRadius, maxRadius, 0),
    outerRadius: getPercentValue(polarOptions.outerRadius, maxRadius, maxRadius * 0.8),
    startAngle,
    endAngle,
    clockWise: false, // this property look useful, why not use it?
  };
};

/*
 * Angle axis is circular; so here we need to look for ticks that overlap (i.e., 0 and 360 degrees)
 * and remove the duplicate tick to avoid rendering issues.
 */
export const combineUniqueAngleTicks = (
  ticks: ReadonlyArray<CartesianTickItem> | undefined,
): ReadonlyArray<CartesianTickItem> | undefined => {
  if (!ticks) {
    return undefined;
  }
  const uniqueTicksMap = new Map<number, CartesianTickItem>();
  ticks.forEach((tick) => {
    const normalizedCoordinate = (tick.coordinate + 360) % 360;
    if (!uniqueTicksMap.has(normalizedCoordinate)) {
      uniqueTicksMap.set(normalizedCoordinate, tick);
    }
  });
  return Array.from(uniqueTicksMap.values());
};
