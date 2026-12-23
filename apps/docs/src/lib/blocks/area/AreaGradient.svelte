<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'January', revenue: 42, costs: 31 },
    { month: 'February', revenue: 48, costs: 33 },
    { month: 'March', revenue: 45, costs: 30 },
    { month: 'April', revenue: 53, costs: 35 },
    { month: 'May', revenue: 58, costs: 34 },
    { month: 'June', revenue: 66, costs: 38 },
  ];
  const id = $props.id();
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart
    {data}
    margin={{ top: 5, right: 16, bottom: 0, left: 16 }}
    title="Revenue and costs per month, in thousand euros"
  >
    <defs>
      <linearGradient id="{id}-revenue" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stop-color="var(--chart-2)" stop-opacity="0.6" />
        <stop offset="95%" stop-color="var(--chart-2)" stop-opacity="0.03" />
      </linearGradient>
      <linearGradient id="{id}-costs" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stop-color="var(--chart-1)" stop-opacity="0.6" />
        <stop offset="95%" stop-color="var(--chart-1)" stop-opacity="0.03" />
      </linearGradient>
    </defs>
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <Tooltip variant="card" formatter={(value) => `€${value}k`} />
    <Area
      type="monotone"
      dataKey="revenue"
      name="Revenue"
      stroke="var(--chart-2)"
      strokeWidth={2}
      fill="url(#{id}-revenue)"
      fillOpacity={1}
    />
    <Area
      type="monotone"
      dataKey="costs"
      name="Costs"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="url(#{id}-costs)"
      fillOpacity={1}
    />
  </AreaChart>
</ResponsiveContainer>
