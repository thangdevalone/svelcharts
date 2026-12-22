<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/PieChart.tsx -->
<script lang="ts" module>
  import type { PolarChartProps } from './chartProps.js';

  export type PieChartProps = PolarChartProps;
</script>

<script lang="ts">
  import PolarChart from './PolarChart.svelte';

  let {
    layout = 'centric',
    startAngle = 0,
    endAngle = 360,
    svgRef = $bindable(null),
    ...props
  }: PieChartProps = $props();

  const options = {
    chartName: 'PieChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
  } as const;
</script>

<PolarChart {...props} {options} {layout} {startAngle} {endAngle} bind:svgRef />
