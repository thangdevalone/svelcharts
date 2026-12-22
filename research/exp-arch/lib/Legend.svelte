<script>import { getChart, useView, hit } from './state.svelte.js'; const chart = getChart(); useView('legend', () => 0, html, 'legend'); let el = $state.raw(null);
$effect(() => { if (!el || !globalThis.__measureLegend) return; chart.items.length; chart.offset.width; hit('measureLegend'); const h = globalThis.__measureLegend(chart); if (Math.abs(h - (chart.legendMeasured ?? 20)) > 1) chart.legendMeasured = h; });</script>
{#snippet html()}<ul class="recharts-legend" bind:this={el}>{#each chart.items as i (i.id)}<li>{i.settings.dataKey}</li>{/each}</ul>{/snippet}
