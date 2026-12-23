<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'January', downloads: 3200 },
    { month: 'February', downloads: 4100 },
    { month: 'March', downloads: 5600 },
    { month: 'April', downloads: 5200 },
    { month: 'May', downloads: 6900 },
    { month: 'June', downloads: 7400 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart {data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }} title="Downloads per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <YAxis
      width={34}
      tickCount={5}
      tickLine={false}
      axisLine={false}
      tickFormatter={(value) => (value ? `${value / 1000}k` : '0')}
    />
    <Tooltip variant="card" />
    <Area
      type="monotone"
      dataKey="downloads"
      name="Downloads"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.25}
    />
  </AreaChart>
</ResponsiveContainer>
