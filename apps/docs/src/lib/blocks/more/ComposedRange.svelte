<script lang="ts">
  import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', range: [-1, 4], mean: 1.5 },
    { month: 'Feb', range: [0, 6], mean: 3 },
    { month: 'Mar', range: [2, 11], mean: 6.5 },
    { month: 'Apr', range: [6, 16], mean: 11 },
    { month: 'May', range: [10, 21], mean: 15.5 },
    { month: 'Jun', range: [13, 24], mean: 18.5 },
    { month: 'Jul', range: [15, 27], mean: 21 },
    { month: 'Aug', range: [15, 26], mean: 20.5 },
    { month: 'Sep', range: [11, 21], mean: 16 },
    { month: 'Oct', range: [7, 15], mean: 11 },
    { month: 'Nov', range: [3, 9], mean: 6 },
    { month: 'Dec', range: [0, 5], mean: 2.5 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <ComposedChart {data} margin={{ top: 10, right: 12, bottom: 0, left: 0 }} title="Temperature over the year">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" interval={1} tickLine={false} axisLine={false} tickMargin={10} />
    <YAxis unit="°" domain={[-10, 30]} tickLine={false} axisLine={false} width={36} />
    <Tooltip
      variant="card"
      indicator="line"
      formatter={(value) => (Array.isArray(value) ? `${value[0]}° to ${value[1]}°` : `${value}°`)}
    />
    <Area
      dataKey="range"
      name="Night to day"
      type="monotone"
      stroke="none"
      fill="var(--chart-2)"
      fillOpacity={0.45}
      activeDot={false}
    />
    <Line dataKey="mean" name="Mean" type="monotone" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
  </ComposedChart>
</ResponsiveContainer>
