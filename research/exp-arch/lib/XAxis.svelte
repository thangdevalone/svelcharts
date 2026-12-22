<svelte:options namespace="svg" />
<script>import { getChart, useAxis, useView } from './state.svelte.js'; let { xAxisId = 0, hide = false } = $props(); const chart = getChart(); const a = useAxis('xAxis', () => ({ id: xAxisId, hide })); useView(a.id, () => 500, v); const pipe = $derived(chart.axis('xAxis', xAxisId));</script>
{#snippet v()}<g class="recharts-xAxis">{#each pipe.ticks as t (t.v)}<text x={t.c} y={chart.offset.top + chart.offset.height + 20}>{t.v}</text>{/each}</g>{/snippet}
