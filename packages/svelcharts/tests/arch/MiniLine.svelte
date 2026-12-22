<svelte:options namespace="svg" />

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { useItem, useView } from 'svelcharts-src/state/register.svelte.js';
  import { getMiniChart, type LineSettings } from './MiniChartState.svelte.js';

  interface Props {
    dataKey: string;
    stroke?: string;
    hide?: boolean;
    children?: Snippet;
    /** Drawn next to the path, while the layers are being painted. */
    extra?: Snippet;
  }
  let { dataKey, stroke = 'blue', hide = false, children, extra }: Props = $props();

  // Views painted on the server come from the collect pass, whose chart is not this one: read the context, not a prop.
  const chart = getMiniChart();
  const item = useItem<LineSettings>('line', { settings: () => ({ dataKey, hide }) });
  useView(item.id, () => 400, line);
  useView(item.id, () => 1200, activeDot);

  const points = $derived.by(() => {
    chart.count('points');
    const x = chart.axis('xAxis').scale;
    const y = chart.axis('yAxis').scale;
    return chart.data.map((datum, i) => ({ x: x(i), y: y(Number(datum[dataKey])) }));
  });
  const active = $derived(chart.activeIndex === null ? undefined : points[chart.activeIndex]);
</script>

<g data-rc={item.id}>{@render children?.()}</g>

{#snippet line()}
  <g class="line" data-key={dataKey}>
    <path fill="none" {stroke} d={points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x},${y}`).join('')} />
    {@render extra?.()}
  </g>
{/snippet}

{#snippet activeDot()}
  {#if active}<circle class="active-dot" cx={active.x} cy={active.y} r="4" />{/if}
{/snippet}
