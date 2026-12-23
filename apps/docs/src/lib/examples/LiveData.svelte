<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  let data = $state.raw(names.map((name, i) => ({ name, value: [40, 62, 35, 80, 55, 71, 48][i] })));

  function shuffle() {
    data = names.map((name) => ({ name, value: Math.round(10 + Math.random() * 85) }));
  }
</script>

<button type="button" onclick={shuffle}>New data</button>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Values that change">
    <CartesianGrid vertical={false} />
    <XAxis dataKey="name" />
    <YAxis domain={[0, 100]} />
    <Tooltip />
    <Line type="monotone" dataKey="value" stroke="#3454d1" strokeWidth={2} animationDuration={600} />
  </LineChart>
</ResponsiveContainer>
