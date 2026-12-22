<script lang="ts" module>
  import type { CartesianChartProps } from './CartesianChart.svelte';

  export type BarChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import CartesianChart from './CartesianChart.svelte';

  let { svgRef = $bindable(null), ...props }: BarChartProps = $props();

  const options = {
    chartName: 'BarChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis', 'item'],
  } as const;
</script>

<CartesianChart {...props} {options} bind:svgRef />
