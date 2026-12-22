<svelte:options namespace="svg" />
<script>import { getChart, useView } from './state.svelte.js'; const chart = getChart(); useView('grid', () => -100, v);</script>
{#snippet v()}<g class="recharts-cartesian-grid">{#each chart.axis('yAxis', 0).ticks as t}<line x1={chart.offset.left} x2={chart.offset.left + chart.offset.width} y1={t.c} y2={t.c} />{/each}</g>{/snippet}
