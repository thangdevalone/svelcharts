<script>
	import { onMount } from 'svelte'; import { ChartState, setChart, hit } from './state.svelte.js'; import { collect } from '#collect'; import Outlet from './Outlet.svelte'; import Bridge from './Bridge.svelte';
	let { children, data, width = 400, height = 200, onstate } = $props();
	const uid = $props.id();
	const chart = new ChartState(uid, () => ({ data, width, height }));
	(globalThis.__hyd ??= []).push(typeof document !== "undefined" && document.getElementById(uid + "-surface") !== null); setChart(chart); onstate?.(chart);
	collect(chart, children);
	let g;
	onMount(() => { chart.live = true; const mo = new MutationObserver(() => chart.reorder(g)); mo.observe(g, { childList: true, subtree: true }); return () => { mo.disconnect(); chart.destroy(); }; });
	const slots = $derived(chart.views.filter((v) => v.slot));
</script>
<div class="recharts-wrapper" style="width:{width}px;height:{height}px" onmousemove={(e) => (chart.pointer = { x: e.clientX, y: e.clientY })} onmouseleave={() => (chart.pointer = null)}>
	<svg id="{uid}-surface" class="recharts-surface" {width} {height} viewBox="0 0 {width} {height}">
		<Outlet {chart} below />
		<g class="rc-children" bind:this={g}>{@render children?.()}</g>
		<Outlet {chart} />
	</svg>
	{#each slots as v (v.id)}<Bridge view={v} />{/each}
</div>
