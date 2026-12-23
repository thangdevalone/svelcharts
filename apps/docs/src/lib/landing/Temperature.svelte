<script lang="ts">
  import {
    Area,
    CartesianGrid,
    ComposedChart,
    Line,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { day: 'Mon', range: [9, 17], mean: 13 },
    { day: 'Tue', range: [11, 21], mean: 16 },
    { day: 'Wed', range: [13, 24], mean: 19 },
    { day: 'Thu', range: [12, 19], mean: 15 },
    { day: 'Fri', range: [8, 16], mean: 12 },
    { day: 'Sat', range: [10, 18], mean: 14 },
  ];
</script>

<ResponsiveContainer width="100%" height={220} initialDimension={{ width: 310, height: 220 }}>
  <ComposedChart {data} title="Lowest, highest and mean temperature">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="day" tickLine={false} />
    <YAxis width={36} unit="°" axisLine={false} tickLine={false} />
    <Tooltip />
    <Area type="monotone" dataKey="range" name="From, to" stroke="none" fill="#3454d1" fillOpacity={0.18} />
    <ReferenceLine
      y={20}
      stroke="#66718a"
      strokeDasharray="6 4"
      label={{ value: 'Warm: 20°', position: 'insideTopRight' }}
    />
    <Line type="monotone" dataKey="mean" name="Mean" stroke="#3454d1" strokeWidth={2} dot={false} />
  </ComposedChart>
</ResponsiveContainer>
