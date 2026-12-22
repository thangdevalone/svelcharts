<script lang="ts" module>
  import type { CartesianChartProps } from './chartProps.js';

  export type ScatterChartProps = CartesianChartProps;
</script>

<script lang="ts">
  import ChartRoot from './ChartRoot.svelte';

  let { svgRef = $bindable(null), ...props }: ScatterChartProps = $props();

  const options = {
    chartName: 'ScatterChart',
    defaultTooltipEventType: 'item',
    validateTooltipEventTypes: ['item'],
  } as const;
</script>

<ChartRoot {...props} {options} bind:svgRef />
