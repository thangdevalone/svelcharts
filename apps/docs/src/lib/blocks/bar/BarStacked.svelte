<script lang="ts">
  import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';
  import ChartLegend from '../ChartLegend.svelte';

  const data = [
    { month: 'Jan', online: 142, store: 98 },
    { month: 'Feb', online: 168, store: 112 },
    { month: 'Mar', online: 195, store: 104 },
    { month: 'Apr', online: 187, store: 126 },
    { month: 'May', online: 224, store: 118 },
    { month: 'Jun', online: 251, store: 131 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Orders per month, online and in store">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Legend itemSorter={null}>
      {#snippet content({ payload })}<ChartLegend {payload} />{/snippet}
    </Legend>
    <Bar dataKey="online" name="Online" stackId="orders" fill="var(--chart-1)" radius={[0, 0, 4, 4]} />
    <Bar dataKey="store" name="In store" stackId="orders" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
  </BarChart>
</ResponsiveContainer>
