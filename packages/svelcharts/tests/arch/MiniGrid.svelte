<svelte:options namespace="svg" />

<script lang="ts">
  import { useView } from 'svelcharts-src/state/register.svelte.js';
  import { getMiniChart } from './MiniChartState.svelte.js';

  const chart = getMiniChart();
  useView('grid', () => -100, view);
</script>

{#snippet view()}
  <g class="grid">
    {#each chart.axis('yAxis').ticks as tick, i (i)}
      <line
        x1={chart.offset.left}
        x2={chart.offset.left + chart.offset.width}
        y1={tick.at}
        y2={tick.at}
        stroke="#ccc"
      />
    {/each}
  </g>
{/snippet}
