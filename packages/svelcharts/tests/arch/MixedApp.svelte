<!-- Series in charts that they do not belong in. -->
<script lang="ts">
  import { Line, LineChart, Pie, PieChart } from 'svelcharts-src/index.js';

  let { isRound }: { isRound: boolean } = $props();
</script>

{#if isRound}
  <PieChart width={100} height={100}><Line dataKey="a" /></PieChart>
{:else}
  <LineChart width={100} height={100}><Pie /></LineChart>
{/if}
