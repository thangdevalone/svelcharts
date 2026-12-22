<script lang="ts">
  import ContextText from './ContextText.svelte';
  import MiniAxis from './MiniAxis.svelte';
  import MiniChart from './MiniChart.svelte';
  import type { MiniChartState } from './MiniChartState.svelte.js';
  import MiniGrid from './MiniGrid.svelte';
  import MiniLayer from './MiniLayer.svelte';
  import MiniLine from './MiniLine.svelte';
  import MiniOverlays from './MiniOverlays.svelte';
  import Provider from './Provider.svelte';
  import { makeData, type AppProps } from './model.svelte.js';

  interface Props extends AppProps {
    layer?: number | null;
    onchart?: (chart: MiniChartState) => void;
  }
  let {
    data = makeData(7),
    first = true,
    middle = false,
    extra = [],
    stroke = 'red',
    charts = 1,
    layer = null,
    onchart,
  }: Props = $props();
</script>

{#each { length: charts }, index (index)}
  <MiniChart {data} {onchart}>
    <defs><linearGradient id="gradient-{index}"><stop offset="5%" stop-color="red" /></linearGradient></defs>
    <MiniGrid />
    <Provider value="dark">
      {#if first}
        <MiniLine dataKey="uv" {stroke}>
          {#snippet extra()}<ContextText />{/snippet}
        </MiniLine>
      {/if}
    </Provider>
    {#if middle}<MiniLine dataKey="amt" />{/if}
    {#each extra as dataKey (dataKey)}<MiniLine {dataKey} />{/each}
    <MiniLine dataKey="pv">
      {#snippet extra()}
        {#if layer !== null}
          <MiniLayer zIndex={layer}><rect class="late" width="1" height="1" /></MiniLayer>
        {/if}
      {/snippet}
    </MiniLine>
    <MiniAxis kind="xAxis" size={30} />
    <MiniAxis kind="yAxis" size={60} />
    <MiniOverlays />
  </MiniChart>
{/each}
