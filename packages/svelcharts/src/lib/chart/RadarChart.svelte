<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/RadarChart.tsx -->
<script lang="ts" module>
  import type { PolarChartProps } from './chartProps.js';

  export type RadarChartProps = PolarChartProps;
</script>

<script lang="ts">
  import PolarChart from './PolarChart.svelte';

  let {
    layout = 'centric',
    startAngle = 90,
    endAngle = -270,
    svgRef = $bindable(null),
    ...props
  }: RadarChartProps = $props();

  const options = {
    chartName: 'RadarChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<PolarChart {...props} {options} {layout} {startAngle} {endAngle} bind:svgRef />
