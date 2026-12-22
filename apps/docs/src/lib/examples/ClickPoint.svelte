<script lang="ts">
  import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { page: 'Home', views: 820 },
    { page: 'Docs', views: 640 },
    { page: 'API', views: 510 },
    { page: 'Blog', views: 700 },
  ];
  let selected = $state<string | number>();
</script>

<p>Selected: <strong>{selected ?? 'click the chart'}</strong></p>

<ResponsiveContainer width="100%" height={240}>
  <LineChart {data} title="Views per page" onclick={(state) => (selected = state.activeLabel)}>
    <XAxis dataKey="page" padding={{ left: 20, right: 20 }} />
    <YAxis />
    <Tooltip />
    <Line dataKey="views" stroke="#1f63d0" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
