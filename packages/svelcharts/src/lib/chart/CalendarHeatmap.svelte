<!-- Not in Recharts. -->
<script lang="ts" module>
  import type { ColorScaleOptions } from '../color/colorScale.js';
  import type { DataKey } from '../core/util/types.js';
  import type { DiagramProps } from './chartProps.js';
  import type { HeatmapCellProps } from './HeatmapCells.svelte';

  export interface CalendarHeatmapProps
    extends
      Omit<DiagramProps, 'fill' | 'radius' | 'name' | 'from' | 'to' | keyof HeatmapCellProps>,
      ColorScaleOptions,
      HeatmapCellProps {
    /** One object for each day, in any order. Days without data stay empty. */
    data?: ReadonlyArray<unknown>;
    /** Where the day is: `'2026-03-01'`, a Date, or a timestamp. */
    dateKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Which value gives the colour. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** First day. By default the first one in the data. */
    from?: string | number | Date;
    /** Last day. By default the last one in the data. */
    to?: string | number | Date;
    /** The day on top: 0 is Sunday, 1 is Monday. */
    weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** Language of months and days. */
    locale?: string;
    /** Names of the months above the weeks. */
    months?: boolean;
    /** Names of some days on the left. */
    weekdays?: boolean;
  }
</script>

<script lang="ts">
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import ChartRoot from './ChartRoot.svelte';
  import HeatmapCells from './HeatmapCells.svelte';
  import { layoutCalendar } from './heatmapLayout.js';

  let {
    data = [],
    dateKey = 'date',
    dataKey = 'value',
    from,
    to,
    weekStart = 1,
    locale = 'en',
    months = true,
    weekdays = true,
    colors,
    domain,
    steps = 5,
    gap = 3,
    radius,
    emptyFill,
    cell,
    unit,
    isAnimationActive,
    animationBegin,
    animationDuration,
    onclick,
    onmouseenter,
    onmouseleave,
    margin = { top: 0, right: 0, bottom: 0, left: 0 },
    svgRef = $bindable(null),
    children,
    ...others
  }: CalendarHeatmapProps = $props();

  const options: ChartOptions = {
    chartName: 'CalendarHeatmap',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (entries, index) => (entries && index ? (entries as never)[index] : undefined),
  };

  const toNumber = (value: unknown) =>
    value == null || value === '' || Number.isNaN(Number(value)) ? undefined : Number(value);
  const entries = $derived(
    data.map((payload) => ({
      date: getValueByDataKey(payload, dateKey) as unknown,
      value: toNumber(getValueByDataKey(payload, dataKey)),
      payload,
    })),
  );
</script>

<ChartRoot {...others} {options} {margin} bind:svgRef>
  <HeatmapCells
    layout={(area, measure) =>
      layoutCalendar({
        entries,
        from,
        to,
        weekStart,
        area,
        gap,
        measure,
        hasMonths: months,
        hasWeekdays: weekdays,
        locale,
      })}
    {colors}
    {domain}
    {steps}
    {radius}
    {emptyFill}
    {cell}
    {unit}
    {isAnimationActive}
    {animationBegin}
    {animationDuration}
    {onclick}
    {onmouseenter}
    {onmouseleave}
    {children}
  />
</ChartRoot>
