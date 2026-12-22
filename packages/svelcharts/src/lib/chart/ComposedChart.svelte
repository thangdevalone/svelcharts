<script lang="ts" module>
  import type { CartesianChartProps } from './chartProps.js';

  export type ComposedChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import ChartRoot from './ChartRoot.svelte';

  let { svgRef = $bindable(null), ...props }: ComposedChartProps = $props();

  const options = {
    chartName: 'ComposedChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<ChartRoot {...props} {options} bind:svgRef />
