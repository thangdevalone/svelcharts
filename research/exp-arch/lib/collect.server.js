import { render } from 'svelte/server'; import { getAllContexts } from 'svelte'; import Probe from './Probe.svelte';
export function collect(chart, children) {
	if (globalThis.__noCollect) return;
	const probe = chart.probe();
	try { render(Probe, { props: { chart: probe, children }, context: new Map(getAllContexts()) }).body; } catch (e) { globalThis.__collectError = e; chart.degraded = true; return; }
	chart.seed(probe);
}
