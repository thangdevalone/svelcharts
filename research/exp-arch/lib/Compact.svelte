<svelte:options namespace="svg" />
<script>import { getChart, setChart, ChartState, useView, own } from './state.svelte.js'; import Outlet from './Outlet.svelte'; let { children } = $props(); const parent = getChart(); const uid = $props.id();
const scope = new ChartState(parent.uid + '-pano', () => ({ data: parent.root.data, width: 300, height: 40 })); useView('brush', () => 501, surface); setChart(scope); $effect(() => () => scope.destroy());</script>
{@render children?.()}
{#snippet surface()}<svg class="panorama" x="60" y="150" width="300" height="40"><Outlet chart={scope} below /><Outlet chart={scope} /></svg>{/snippet}
