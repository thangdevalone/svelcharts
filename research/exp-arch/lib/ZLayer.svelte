<svelte:options namespace="svg" />
<script>import { getChart, useView } from './state.svelte.js'; import { getAllContexts } from 'svelte'; let { z = 0, children } = $props(); const chart = getChart(); const contexts = getAllContexts();
if (globalThis.__late === 'effect') $effect(() => { const r = chart.addView('zl', () => z, children, undefined, contexts); return () => chart.remove('views', r); }); else useView('zl', () => z, children);</script>
