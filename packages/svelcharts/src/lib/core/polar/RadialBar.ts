// Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/polar/RadialBar.tsx (the parts that need no React)

import type { Series } from 'd3-shape';
import omit from 'es-toolkit/compat/omit';
import type { AnimationInterpolateFn } from '../animation/AnimatedItems.js';
import type { TooltipTriggerInfo } from '../context/tooltipContext.js';
import { withEntryFillColor } from '../fill/fillDefinitions.js';
import type { ReactElement } from '../platform.js';
import type { Props as SectorProps } from '../shape/Sector.js';
import type { ChartData } from '../state/chartDataSlice.js';
import type { BaseAxisWithScale } from '../state/selectors/axisSelectors.js';
import {
  type BarPositionPosition,
  getCateCoordinateOfBar,
  getValueByDataKey,
  truncateByDomain,
} from '../util/ChartUtils.js';
import { interpolate, mathSign } from '../util/DataUtils.js';
import type { DataKey, LayoutType, PolarLayout, PolarViewBoxRequired, TickItem } from '../util/types.js';

const STABLE_EMPTY_ARRAY: readonly RadialBarDataItem[] = [];

/**
 * @public
 */
export type RadialBarDataItem = Omit<SectorProps, 'fill'> &
  PolarViewBoxRequired &
  TooltipTriggerInfo & {
    /**
     * The color of the entry. A fill object in the props paints the entry with its definition.
     */
    fill?: string;
    value?: any;
    payload?: any;
    background?: Omit<SectorProps, 'fill'> & { fill?: string };
  };

export function computeRadialBarDataItems({
  displayedData,
  stackedData,
  dataStartIndex,
  stackedDomain,
  dataKey,
  baseValue,
  layout,
  radiusAxis,
  radiusAxisTicks,
  bandSize,
  pos,
  angleAxis,
  minAngle,
  minPointSize,
  cx,
  cy,
  angleAxisTicks,
  cells,
  startAngle: rootStartAngle,
  endAngle: rootEndAngle,
}: {
  displayedData: ChartData;
  stackedData: Series<Record<number, number>, DataKey<any>> | undefined;
  dataStartIndex: number;
  stackedDomain: ReadonlyArray<unknown> | null;
  dataKey: DataKey<any> | undefined;
  baseValue: number | unknown;
  layout: LayoutType;
  radiusAxis: BaseAxisWithScale;
  radiusAxisTicks: ReadonlyArray<TickItem> | undefined;
  bandSize: number;
  pos: BarPositionPosition;
  angleAxis: BaseAxisWithScale;
  minAngle: number;
  minPointSize: number;
  cx: number;
  cy: number;
  angleAxisTicks: ReadonlyArray<TickItem> | undefined;
  cells: ReadonlyArray<ReactElement> | undefined;
  startAngle: number;
  endAngle: number;
}): ReadonlyArray<RadialBarDataItem> {
  if (angleAxisTicks == null || radiusAxisTicks == null) {
    return STABLE_EMPTY_ARRAY;
  }

  return (displayedData ?? []).map((entry: unknown, index: number) => {
    /*
     * `id` from a data entry is never spread on rendered elements to avoid duplicate DOM ids.
     * The raw entry, id included, stays available through `payload`.
     */
    const entryWithoutId = entry != null && typeof entry === 'object' ? omit(entry, ['id']) : entry;
    let value,
      innerRadius: number | null | undefined,
      outerRadius: number | undefined,
      startAngle: number | null,
      endAngle: number,
      backgroundSector;

    if (stackedData) {
      // @ts-expect-error truncateByDomain expects only numerical domain, but it can received categorical domain too
      value = truncateByDomain(stackedData[dataStartIndex + index], stackedDomain);
    } else {
      value = getValueByDataKey(entry, dataKey);
      if (!Array.isArray(value)) {
        value = [baseValue, value];
      }
    }

    if (layout === 'radial') {
      startAngle = angleAxis.scale.map(value[0]) ?? rootStartAngle;
      const valueAngle = angleAxis.scale.map(value[1]);
      endAngle = valueAngle ?? startAngle;
      innerRadius = getCateCoordinateOfBar({
        axis: radiusAxis,
        ticks: radiusAxisTicks,
        bandSize,
        offset: pos.offset,
        entry,
        index,
      });
      if (innerRadius != null && endAngle != null && startAngle != null) {
        outerRadius = innerRadius + pos.size;
        let deltaAngle = endAngle - startAngle;

        if (valueAngle != null && Math.abs(minPointSize) > 0 && Math.abs(deltaAngle) < Math.abs(minPointSize)) {
          const delta = mathSign(deltaAngle || minPointSize) * (Math.abs(minPointSize) - Math.abs(deltaAngle));

          endAngle += delta;
          deltaAngle = endAngle - startAngle;
        }

        // Zero-value bars are excluded so a truly empty bar never gets an artificial sliver.
        // Negative minAngle is normalized the same way Pie normalizes pieSettings.minAngle.
        // Note: like minPointSize above, this expands each bar independently, so a stacked
        // bar's expansion can overlap into its neighbor's range. That is an existing
        // limitation shared with minPointSize, not something new to minAngle.
        if (Math.abs(minAngle) > 0 && deltaAngle !== 0 && Math.abs(deltaAngle) < Math.abs(minAngle)) {
          const delta = mathSign(deltaAngle) * (Math.abs(minAngle) - Math.abs(deltaAngle));
          endAngle += delta;
        }
        backgroundSector = {
          background: {
            cx,
            cy,
            innerRadius,
            outerRadius,
            startAngle: rootStartAngle,
            endAngle: rootEndAngle,
          },
        };
      }
    } else {
      innerRadius = radiusAxis.scale.map(value[0]);
      outerRadius = radiusAxis.scale.map(value[1]);
      startAngle = getCateCoordinateOfBar({
        axis: angleAxis,
        ticks: angleAxisTicks,
        bandSize,
        offset: pos.offset,
        entry,
        index,
      });
      if (innerRadius != null && outerRadius != null && startAngle != null) {
        endAngle = startAngle + pos.size;
        const deltaRadius = outerRadius - innerRadius;

        if (Math.abs(minPointSize) > 0 && Math.abs(deltaRadius) < Math.abs(minPointSize)) {
          const delta = mathSign(deltaRadius || minPointSize) * (Math.abs(minPointSize) - Math.abs(deltaRadius));
          outerRadius += delta;
        }
      }
    }

    return withEntryFillColor<RadialBarDataItem>(
      {
        // @ts-expect-error can't spread unknown
        ...entryWithoutId,
        ...backgroundSector,
        payload: entry,
        value: stackedData ? value : value[1],
        cx,
        cy,
        innerRadius,
        outerRadius,
        startAngle,
        // @ts-expect-error endAngle is used before assigned (?)
        endAngle,
        ...(cells && cells[index] && cells[index].props),
      } satisfies RadialBarDataItem,
      entry,
    );
  });
}

export const defaultRadialBarAnimateItems: AnimationInterpolateFn<RadialBarDataItem, PolarLayout> = (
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
          startAngle: interpolate(item.prev.startAngle, item.next.startAngle, animationElapsedTime),
          endAngle: interpolate(item.prev.endAngle, item.next.endAngle, animationElapsedTime),
        },
      ];
    }
    // added
    return [
      {
        ...item.next,
        endAngle: interpolate(item.next.startAngle, item.next.endAngle, animationElapsedTime),
      },
    ];
  });
};

export function parseCornerRadius(cornerRadius: string | number | undefined): number | undefined {
  if (typeof cornerRadius === 'string') {
    return parseInt(cornerRadius, 10);
  }

  return cornerRadius;
}
