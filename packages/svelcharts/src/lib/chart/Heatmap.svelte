<!-- Not in Recharts. -->
<script lang="ts" module>
  import type { ColorScaleOptions } from '../color/colorScale.js';
  import type { DataKey } from '../core/util/types.js';
  import type { DiagramProps } from './chartProps.js';
  import type { HeatmapCellProps } from './HeatmapCells.svelte';

  export interface HeatmapProps
    extends
      Omit<DiagramProps, 'fill' | 'radius' | 'name' | keyof HeatmapCellProps>,
      ColorScaleOptions,
      HeatmapCellProps {
    /** One object for each field. Fields without data stay empty. */
    data?: ReadonlyArray<unknown>;
    /** Which value gives the column. */
    xKey: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Which value gives the row. */
    yKey: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** Which value gives the colour. */
    dataKey?: DataKey<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    /** The columns in their order. By default as they come in the data. */
    xValues?: ReadonlyArray<string | number>;
    /** The rows in their order, from the top. */
    yValues?: ReadonlyArray<string | number>;
    /** Names of the columns. False hides them, a function changes them. */
    xTick?: boolean | ((value: string | number) => string);
    /** Names of the rows. */
    yTick?: boolean | ((value: string | number) => string);
    /** Writes the values into the fields. A function changes the text. */
    label?: boolean | ((value: number) => string);
  }
</script>

<script lang="ts">
  import { getValueByDataKey } from '../core/util/ChartUtils.js';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import ChartRoot from './ChartRoot.svelte';
  import HeatmapCells from './HeatmapCells.svelte';
  import { layoutGrid } from './heatmapLayout.js';

  let {
    data = [],
    xKey,
    yKey,
    dataKey = 'value',
    xValues,
    yValues,
    xTick = true,
    yTick = true,
    label,
    colors,
    domain,
    steps,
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
  }: HeatmapProps = $props();

  const options: ChartOptions = {
    chartName: 'Heatmap',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (entries, index) => (entries && index ? (entries as never)[index] : undefined),
  };

  const toNumber = (value: unknown) =>
    value == null || value === '' || Number.isNaN(Number(value)) ? undefined : Number(value);
  const entries = $derived(
    data.map((payload) => ({
      x: getValueByDataKey(payload, xKey) as unknown,
      y: getValueByDataKey(payload, yKey) as unknown,
      value: toNumber(getValueByDataKey(payload, dataKey)),
      payload,
    })),
  );
  type Format = (value: unknown) => string;
  const toFormat = (tick: HeatmapProps['xTick']) => (typeof tick === 'function' ? tick : String) as Format;
  const formatX = $derived(toFormat(xTick));
  const formatY = $derived(toFormat(yTick));
</script>

<ChartRoot {...others} {options} {margin} bind:svgRef>
  <HeatmapCells
    layout={(area, measure) =>
      layoutGrid({
        entries,
        columns: xValues,
        rows: yValues,
        area,
        gap,
        measure,
        formatX: xTick === false ? undefined : formatX,
        formatY: yTick === false ? undefined : formatY,
        nameOf: (x, y) => `${formatY(y)}, ${formatX(x)}`,
      })}
    {label}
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
