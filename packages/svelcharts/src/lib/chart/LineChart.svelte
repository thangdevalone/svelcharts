<script lang="ts" module>
  import type { CartesianChartProps } from './CartesianChart.svelte';

  export type LineChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import CartesianChart from './CartesianChart.svelte';

  let { svgRef = $bindable(null), ...props }: LineChartProps = $props();

  const options = {
    chartName: 'LineChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<CartesianChart {...props} {options} bind:svgRef />
