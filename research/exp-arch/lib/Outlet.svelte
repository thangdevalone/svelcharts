<svelte:options namespace="svg" />
<script>import Bridge from './Bridge.svelte'; let { chart, below } = $props(); const layers = $derived(below && chart.degraded ? [] : chart.layers.filter((l) => below ? l.z < 0 : l.z > 0));</script>
{#each layers as l (l.z)}<g class="recharts-zIndex-layer_{l.z}">{#each l.views as v (v.id)}<Bridge view={v} />{/each}</g>{/each}
