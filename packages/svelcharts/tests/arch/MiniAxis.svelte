<svelte:options namespace="svg" />

<script lang="ts">
  import { useAxis, useView } from 'svelcharts-src/state/register.svelte.js';
  import { getMiniChart, type AxisKind, type AxisSettings } from './MiniChartState.svelte.js';

  let { kind, size = 40 }: { kind: AxisKind; size?: number } = $props();

  const chart = getMiniChart();
  // svelte-ignore state_referenced_locally
  const axis = useAxis<AxisSettings>(kind, () => ({ size }));
  useView(axis.id, () => 500, view);
  const pipeline = $derived(chart.axis(kind));
</script>

{#snippet view()}
  <g class={kind}>
    {#each pipeline.ticks as tick, i (i)}
      <text x={kind === 'xAxis' ? tick.at : chart.offset.left} y={kind === 'xAxis' ? 190 : tick.at}>{tick.text}</text>
    {/each}
  </g>
{/snippet}
