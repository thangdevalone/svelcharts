<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/SunburstChart.tsx -->
<script lang="ts" module>
  import type { Fill } from '../fill/fills.js';
  import type { Snippet } from 'svelte';
  import type { LabelListProp } from '../component/LabelList.svelte';
  import type { TextProps } from '../component/Text.svelte';
  import type { SunburstData, SunburstSector } from '../core/chart/Sunburst.js';
  import type { SectorProps } from '../shape/Sector.svelte';
  import type { DiagramProps } from './chartProps.js';

  export type { SunburstData, SunburstSector };
  export type SunburstHandler = (node: SunburstData, event: MouseEvent) => void;

  export interface SunburstChartProps extends Omit<DiagramProps, 'fill'> {
    /** A tree: `children` within `children`. The root itself is not drawn. */
    data: SunburstData;
    /** Which value gives the angle of a sector. */
    dataKey?: string;
    nameKey?: string;
    /** Width of the lines between the sectors. */
    padding?: number;
    /** Space between the rings. */
    ringPadding?: number;
    innerRadius?: number;
    outerRadius?: number;
    /** Center of the chart in pixels. */
    cx?: number;
    cy?: number;
    /** In degrees: 0 is on the right, and it goes counterclockwise. */
    startAngle?: number;
    endAngle?: number;
    /** Colour of the sectors that have none in the data, and whose ancestors have none either. */
    fill?: Fill;
    stroke?: string;
    cornerRadius?: number | string;
    /** An object sets attributes of all sectors, a snippet draws them. */
    shape?: SectorProps | Snippet<[SunburstSector]>;
    /** Attributes of the labels. */
    textOptions?: TextProps;
    /** By default the values. False hides them, an object or a snippet changes them. */
    label?: LabelListProp;
    onclick?: SunburstHandler;
    onmouseenter?: SunburstHandler;
    onmouseleave?: SunburstHandler;
  }
</script>

<script lang="ts">
  import { get } from '../core/util/get.js';
  import PolarLabelText from '../component/PolarLabelText.svelte';
  import type { ChartOptions } from '../state/ChartState.svelte.js';
  import ChartRoot from './ChartRoot.svelte';
  import SunburstSectors from './SunburstSectors.svelte';

  let {
    data,
    dataKey = 'value',
    nameKey = 'name',
    padding = 2,
    ringPadding = 2,
    innerRadius = 50,
    outerRadius,
    cx,
    cy,
    startAngle = 0,
    endAngle = 360,
    fill,
    stroke,
    cornerRadius,
    shape,
    textOptions,
    label = true,
    onclick,
    onmouseenter,
    onmouseleave,
    margin = { top: 0, right: 0, bottom: 0, left: 0 },
    svgRef = $bindable(null),
    children,
    ...others
  }: SunburstChartProps = $props();

  const options: ChartOptions = {
    chartName: 'Sunburst',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
    tooltipPayloadSearcher: (nodes, index) => (nodes && index ? get(nodes, index) : undefined),
    labelText: PolarLabelText,
  };
</script>

<ChartRoot {...others} {options} {margin} bind:svgRef>
  <SunburstSectors
    {data}
    {dataKey}
    {nameKey}
    {padding}
    {ringPadding}
    {innerRadius}
    {outerRadius}
    {cx}
    {cy}
    {startAngle}
    {endAngle}
    {fill}
    {stroke}
    {cornerRadius}
    {shape}
    {textOptions}
    {label}
    {onclick}
    {onmouseenter}
    {onmouseleave}
    {children}
  />
</ChartRoot>
