<script lang="ts">
  import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';
  import ChartLegend from '../ChartLegend.svelte';

  const data = [
    { month: 'January', solar: 18, wind: 72 },
    { month: 'February', solar: 26, wind: 68 },
    { month: 'March', solar: 44, wind: 59 },
    { month: 'April', solar: 61, wind: 47 },
    { month: 'May', solar: 73, wind: 38 },
    { month: 'June', solar: 79, wind: 35 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <AreaChart {data} margin={{ top: 5, right: 16, bottom: 0, left: 16 }} title="Power per month, in megawatt hours">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <Tooltip variant="card" formatter={(value) => `${value} MWh`} />
    <Legend>
      {#snippet content({ payload })}<ChartLegend {payload} />{/snippet}
    </Legend>
    <Area
      type="monotone"
      dataKey="wind"
      name="Wind"
      stackId="all"
      stroke="var(--chart-2)"
      strokeWidth={2}
      fill="var(--chart-2)"
      fillOpacity={0.35}
    />
    <Area
      type="monotone"
      dataKey="solar"
      name="Solar"
      stackId="all"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.35}
    />
  </AreaChart>
</ResponsiveContainer>
