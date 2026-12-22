<script lang="ts" module>
  import type { CartesianChartProps } from './chartProps.js';

  export type LineChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import ChartRoot from './ChartRoot.svelte';

  let { svgRef = $bindable(null), ...props }: LineChartProps = $props();

  const options = {
    chartName: 'LineChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<ChartRoot {...props} {options} bind:svgRef />
