<script lang="ts" module>
  import type { CartesianChartProps } from './chartProps.js';

  export type AreaChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import ChartRoot from './ChartRoot.svelte';

  let { svgRef = $bindable(null), ...props }: AreaChartProps = $props();

  const options = {
    chartName: 'AreaChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<ChartRoot {...props} {options} bind:svgRef />
