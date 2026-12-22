<script>import { setChart } from './state.svelte.js'; let { chart, children } = $props(); setChart(chart);</script>
{@render children?.()}
