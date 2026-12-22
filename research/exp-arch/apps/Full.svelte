<script>
 import Chart from '../lib/Chart.svelte'; import XAxis from '../lib/XAxis.svelte'; import YAxis from '../lib/YAxis.svelte'; import Grid from '../lib/Grid.svelte'; import Line from '../lib/Line.svelte'; import Tooltip from '../lib/Tooltip.svelte'; import Legend from '../lib/Legend.svelte'; import ThemeProvider from '../lib/ThemeProvider.svelte'; import ThemeText from '../lib/ThemeText.svelte';
 let { ctl } = $props();
</script>
<Chart data={ctl.data} width={ctl.width} onstate={(s) => (ctl.chart = s)}>
	<defs><linearGradient id="g1"><stop offset="5%" stop-color="red" /></linearGradient></defs>
	<Grid />
	<ThemeProvider value="dark"><Line dataKey="uv" stroke={ctl.stroke}>{#snippet shape()}<ThemeText />{/snippet}</Line></ThemeProvider>
	{#if ctl.mid}<Line dataKey="amt" />{/if}
	{#each ctl.extra as k (k)}<Line dataKey={k} />{/each}
	<Line dataKey="pv" />
	<XAxis /><YAxis width={ctl.yWidth} /><Tooltip /><Legend />
</Chart>
