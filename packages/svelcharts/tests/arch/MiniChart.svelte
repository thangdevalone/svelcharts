<script lang="ts">
  import { onMount } from 'svelte';
  import { collect } from 'svelcharts-src/state/collect.js';
  import Bridge from 'svelcharts-src/state/Bridge.svelte';
  import LayerOutlet from 'svelcharts-src/state/LayerOutlet.svelte';
  import { watchDocumentOrder } from 'svelcharts-src/state/documentOrder.js';
  import { setRegistry } from 'svelcharts-src/state/register.svelte.js';
  import { MiniChartState, setMiniChart, type MiniChartProps } from './MiniChartState.svelte.js';

  let props: MiniChartProps = $props();

  const uid = $props.id();
  const chart = new MiniChartState(uid, () => props);
  setRegistry(chart);
  setMiniChart(chart);
  // svelte-ignore state_referenced_locally
  collect(chart, props.children);
  // svelte-ignore state_referenced_locally
  props.onchart?.(chart);

  let childLayer: SVGGElement;
  onMount(() => {
    const stopWatching = watchDocumentOrder(chart, childLayer);
    return () => {
      stopWatching();
      chart.destroy();
    };
  });

  const htmlViews = $derived(chart.views.filter((view) => view.slot !== undefined));
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="mini-chart"
  onmousemove={(event) => (chart.pointerX = event.clientX - event.currentTarget.getBoundingClientRect().left)}
  onmouseleave={() => (chart.pointerX = null)}
>
  <svg id="{uid}-surface" width={props.width ?? 400} height={props.height ?? 200}>
    <LayerOutlet registry={chart} side="below" />
    <g class="children" bind:this={childLayer}>{@render props.children?.()}</g>
    <LayerOutlet registry={chart} side="above" />
  </svg>
  {#each htmlViews as view (view.id)}<Bridge {view} />{/each}
</div>
