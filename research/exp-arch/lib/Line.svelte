<svelte:options namespace="svg" />
<script>
	import { getContext, hasContext } from 'svelte'; import { getChart, useItem, useView, hit } from './state.svelte.js';
	let { dataKey, stroke = '#3182bd', hide = false, xAxisId = 0, yAxisId = 0, children, shape } = $props();
	const chart = getChart(); const item = useItem(() => { hit('settings'); return { dataKey, hide, xAxisId, yAxisId }; });
	chart.axis('xAxis', xAxisId);
	useView(item.id, () => 400, curve); useView(item.id, () => 1200, activeDot);
	const points = $derived.by(() => { const x = chart.axis('xAxis', xAxisId).scale, y = chart.axis('yAxis', yAxisId).scale; hit('points:' + dataKey); return !x || !y ? [] : chart.data.map((d, i) => ({ x: x(i), y: y(d[dataKey]) })); });
	const path = $derived.by(() => { hit('path'); return points.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(''); });
	const dot = $derived(chart.index == null ? null : points[chart.index]);
</script>
<g data-rc={item.id}>{@render children?.()}</g>
{#snippet curve()}<g class="recharts-line" id={item.id}><path d={path} {stroke} fill="none" />{@render shape?.()}</g>{/snippet}
{#snippet activeDot()}{#if dot}<circle class="recharts-active-dot" cx={dot.x} cy={dot.y} r="4" />{/if}{/snippet}
