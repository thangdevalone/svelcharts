<script lang="ts">
  import { useView } from 'svelcharts-src/state/register.svelte.js';
  import { getMiniChart } from './MiniChartState.svelte.js';

  const chart = getMiniChart();
  useView('legend', () => 0, legend, 'legend');
  useView('tooltip', () => 0, tooltip, 'tooltip');
</script>

{#snippet legend()}
  <ul class="legend">
    {#each chart.lines as line (line.id)}<li>{line.settings.dataKey}</li>{/each}
  </ul>
{/snippet}

{#snippet tooltip()}
  {#if chart.tooltip}<p class="tooltip">{chart.tooltip.label}: {chart.tooltip.rows.join()}</p>{/if}
{/snippet}
