<script lang="ts" module>
  import type { CartesianChartProps } from './CartesianChart.svelte';

  export type ComposedChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import CartesianChart from './CartesianChart.svelte';

  let { svgRef = $bindable(null), ...props }: ComposedChartProps = $props();

  const options = {
    chartName: 'ComposedChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<CartesianChart {...props} {options} bind:svgRef />
