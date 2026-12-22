<svelte:options namespace="svg" />
<script>import { getChart, useAxis, useView, hit } from './state.svelte.js'; let { yAxisId = 0, width = 60 } = $props(); const chart = getChart(); const a = useAxis('yAxis', () => ({ id: yAxisId, width })); useView(a.id, () => 500, v); const pipe = $derived(chart.axis('yAxis', yAxisId));
let el = $state.raw(null);
$effect(() => { if (width !== 'auto' || !el || !globalThis.__measureY) return; pipe.ticks; hit('measureY'); const w = globalThis.__measureY(chart); if (globalThis.__naive || Math.abs(w - (chart.yMeasured ?? 40)) > 1) chart.yMeasured = w; });</script>
{#snippet v()}<g class="recharts-yAxis" bind:this={el}>{#each pipe.ticks as t}<text x={chart.offset.left} y={t.c}>{t.v}</text>{/each}</g>{/snippet}
