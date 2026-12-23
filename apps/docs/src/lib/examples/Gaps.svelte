<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  let connectNulls = $state(false);

  const data = [21, 23, null, 26, 25, null, null, 22, 24, 27].map((celsius, hour) => ({ hour: `${hour}:00`, celsius }));
</script>

<label><input type="checkbox" bind:checked={connectNulls} /> Draw through missing values</label>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Temperature with missing readings">
    <CartesianGrid vertical={false} />
    <XAxis dataKey="hour" />
    <YAxis domain={['dataMin - 2', 'dataMax + 2']} unit="°" />
    <Tooltip />
    <Line type="monotone" dataKey="celsius" stroke="#ff3e00" strokeWidth={2} {connectNulls} />
  </LineChart>
</ResponsiveContainer>
