<!-- Ported from Recharts 3.11.3 (MIT), commit c4491f1: src/chart/FunnelChart.tsx -->
<script lang="ts" module>
  import type { CartesianChartProps } from './chartProps.js';

  export type FunnelChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import ChartRoot from './ChartRoot.svelte';

  let { svgRef = $bindable(null), ...props }: FunnelChartProps = $props();

  const options = {
    chartName: 'FunnelChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
  } as const;
</script>

<ChartRoot {...props} {options} bind:svgRef />
