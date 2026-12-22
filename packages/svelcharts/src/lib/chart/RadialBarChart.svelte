<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/RadialBarChart.tsx -->
<script lang="ts" module>
  import type { PolarChartProps } from './chartProps.js';

  export type RadialBarChartProps = PolarChartProps;
</script>

<script lang="ts">
  import PolarChart from './PolarChart.svelte';

  let {
    layout = 'radial',
    startAngle = 0,
    endAngle = 360,
    svgRef = $bindable(null),
    ...props
  }: RadialBarChartProps = $props();

  const options = {
    chartName: 'RadialBarChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis', 'item'],
  } as const;
</script>

<PolarChart {...props} {options} {layout} {startAngle} {endAngle} bind:svgRef />
