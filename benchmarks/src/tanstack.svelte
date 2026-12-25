<script>
  import { defineChart, lineY } from '@tanstack/charts';
  import { scaleLinear } from '@tanstack/charts/scales/linear';
  import { Chart } from '@tanstack/charts/svelte';
  import { tooltip } from '@tanstack/charts/tooltip';

  let { model } = $props();

  const definition = $derived(
    defineChart({
      marks: [lineY(model.data, { id: 'line', x: 'x', y: 'y' })],
      scales: { x: { scale: scaleLinear, grid: true }, y: { scale: scaleLinear, grid: true } },
      tooltip,
    }),
  );
</script>

<Chart {definition} width={800} height={400} ariaLabel="Line" />
