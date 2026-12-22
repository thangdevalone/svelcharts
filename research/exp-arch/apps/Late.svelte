<script>import Chart from '../lib/Chart.svelte'; import XAxis from '../lib/XAxis.svelte'; import YAxis from '../lib/YAxis.svelte'; import Line from '../lib/Line.svelte'; import ZLayer from '../lib/ZLayer.svelte'; let { ctl, z } = $props();</script>
<Chart data={ctl.data}><Line dataKey="pv">{#snippet shape()}<ZLayer z={z.v}><rect class="late" /></ZLayer>{/snippet}</Line><XAxis /><YAxis /></Chart>
