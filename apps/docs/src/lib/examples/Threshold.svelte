<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';
  import PeakMarker from './PeakMarker.svelte';

  const data = [
    { day: 'Mon', orders: 31 },
    { day: 'Tue', orders: 44 },
    { day: 'Wed', orders: 58 },
    { day: 'Thu', orders: 39 },
    { day: 'Fri', orders: 47 },
  ];
  const peak = data.reduce((best, row) => (row.orders > best.orders ? row : best));
</script>

<ResponsiveContainer width="100%" height={260}>
  <BarChart {data} margin={{ top: 30, right: 5, bottom: 5, left: 5 }} title="Orders, with the best day marked">
    <XAxis dataKey="day" />
    <YAxis domain={[0, 60]} />
    <Tooltip />
    <Bar dataKey="orders" fill="#ffb59c" />
    <PeakMarker x={peak.day} y={peak.orders} />
  </BarChart>
</ResponsiveContainer>
