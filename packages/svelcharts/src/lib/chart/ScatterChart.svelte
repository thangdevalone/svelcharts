<script lang="ts" module>
  import type { CartesianChartProps } from './CartesianChart.svelte';

  export type ScatterChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import CartesianChart from './CartesianChart.svelte';

  let { svgRef = $bindable(null), ...props }: ScatterChartProps = $props();

  const options = {
    chartName: 'ScatterChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
  } as const;
</script>

<CartesianChart {...props} {options} bind:svgRef />
