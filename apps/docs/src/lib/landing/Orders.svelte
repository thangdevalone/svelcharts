<script lang="ts">
  import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', orders: 12 },
    { day: 'Tue', orders: 19 },
    { day: 'Wed', orders: 9 },
    { day: 'Thu', orders: 24 },
    { day: 'Fri', orders: 31 },
  ];
</script>

<ResponsiveContainer width="100%" height={240} initialDimension={{ width: 600, height: 240 }}>
  <LineChart {data} title="Orders per day">
    <XAxis dataKey="day" />
    <YAxis />
    <Tooltip />
    <Line dataKey="orders" stroke="#3454d1" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
