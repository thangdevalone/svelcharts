<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'January', desktop: 820, mobile: 420 },
    { month: 'February', desktop: 1010, mobile: 570 },
    { month: 'March', desktop: 930, mobile: 490 },
    { month: 'April', desktop: 1080, mobile: 610 },
    { month: 'May', desktop: 1190, mobile: 720 },
    { month: 'June', desktop: 1260, mobile: 800 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart {data} margin={{ top: 5, right: 16, bottom: 0, left: 16 }} title="Visitors per month by device">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <Tooltip variant="card" />
    <Area
      type="natural"
      dataKey="mobile"
      name="Mobile"
      stackId="all"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.35}
    />
    <Area
      type="natural"
      dataKey="desktop"
      name="Desktop"
      stackId="all"
      stroke="var(--chart-2)"
      strokeWidth={2}
      fill="var(--chart-2)"
      fillOpacity={0.35}
    />
  </AreaChart>
</ResponsiveContainer>
