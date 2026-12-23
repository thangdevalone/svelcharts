<script lang="ts">
  import { Area, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', range: [9, 17], mean: 13 },
    { day: 'Tue', range: [11, 21], mean: 16 },
    { day: 'Wed', range: [13, 24], mean: 19 },
    { day: 'Thu', range: [12, 19], mean: 15 },
    { day: 'Fri', range: [8, 16], mean: 12 },
  ];
</script>

<ResponsiveContainer width="100%" height={260}>
  <ComposedChart {data} title="Lowest, highest and mean temperature">
    <XAxis dataKey="day" />
    <YAxis unit="°" />
    <Tooltip />
    <Area type="monotone" dataKey="range" name="From, to" stroke="none" fill="#ff3e00" fillOpacity={0.2} />
    <Line type="monotone" dataKey="mean" name="Mean" stroke="#ff3e00" strokeWidth={2} />
  </ComposedChart>
</ResponsiveContainer>
