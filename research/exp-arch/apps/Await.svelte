<script>import Chart from '../lib/Chart.svelte'; import YAxis from '../lib/YAxis.svelte'; import Line from '../lib/Line.svelte'; import AsyncChild from '../lib/AsyncChild.svelte'; let { ctl } = $props();</script>
<Chart data={ctl.data}><Line dataKey="pv" /><AsyncChild /><YAxis /></Chart>
