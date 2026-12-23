<script lang="ts">
  import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';
  import ChartLegend from '../ChartLegend.svelte';

  const data = [
    { month: 'Jan', income: 48, costs: 31 },
    { month: 'Feb', income: 54, costs: 36 },
    { month: 'Mar', income: 51, costs: 42 },
    { month: 'Apr', income: 63, costs: 39 },
    { month: 'May', income: 70, costs: 37 },
    { month: 'Jun', income: 78, costs: 41 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 14, bottom: 0, left: 14 }} title="Income and costs per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip
      variant="card"
      indicator="line"
      itemSorter={(item) => -Number(item.value)}
      formatter={(value) => `${value}k €`}
    />
    <Legend itemSorter={null}>
      {#snippet content({ payload })}<ChartLegend {payload} />{/snippet}
    </Legend>
    <Line type="monotone" dataKey="income" name="Income" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
    <Line type="monotone" dataKey="costs" name="Costs" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
  </LineChart>
</ResponsiveContainer>
