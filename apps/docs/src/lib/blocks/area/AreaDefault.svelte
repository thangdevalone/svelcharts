<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'January', visitors: 1240 },
    { month: 'February', visitors: 1580 },
    { month: 'March', visitors: 1420 },
    { month: 'April', visitors: 1690 },
    { month: 'May', visitors: 1910 },
    { month: 'June', visitors: 2060 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart {data} margin={{ top: 5, right: 16, bottom: 0, left: 16 }} title="Visitors per month">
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
      dataKey="visitors"
      name="Visitors"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.25}
    />
  </AreaChart>
</ResponsiveContainer>
