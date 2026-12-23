<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'January', orders: 320 },
    { month: 'February', orders: 410 },
    { month: 'March', orders: 385 },
    { month: 'April', orders: 290 },
    { month: 'May', orders: 360 },
    { month: 'June', orders: 430 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart {data} margin={{ top: 5, right: 16, bottom: 0, left: 16 }} title="Orders per month">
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
      type="linear"
      dataKey="orders"
      name="Orders"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.25}
    />
  </AreaChart>
</ResponsiveContainer>
