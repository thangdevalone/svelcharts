<script>
 import Chart from '../lib/Chart.svelte'; import XAxis from '../lib/XAxis.svelte'; import YAxis from '../lib/YAxis.svelte'; import Line from '../lib/Line.svelte'; import Tooltip from '../lib/Tooltip.svelte';
 let { ctl } = $props();
</script>
<Chart data={ctl.data} width={ctl.width} onstate={(s) => (ctl.chart = s)}>
	{#if !ctl.mid}<Line dataKey="uv" />{/if}
	{#each ctl.extra as k (k)}<Line dataKey={k} />{/each}
	<Line dataKey="pv" stroke={ctl.stroke} />
	<XAxis /><YAxis width={ctl.yWidth} /><Tooltip />
</Chart>
