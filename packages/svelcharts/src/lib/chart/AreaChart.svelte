<script lang="ts" module>
  import type { CartesianChartProps } from './CartesianChart.svelte';

  export type AreaChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import CartesianChart from './CartesianChart.svelte';

  let { svgRef = $bindable(null), ...props }: AreaChartProps = $props();

  const options = {
    chartName: 'AreaChart',
    defaultTooltipEventType: 'axis',
    validateTooltipEventTypes: ['axis'],
  } as const;
</script>

<CartesianChart {...props} {options} bind:svgRef />
