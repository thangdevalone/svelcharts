<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', customers: 186 },
    { month: 'Feb', customers: 245 },
    { month: 'Mar', customers: 237 },
    { month: 'Apr', customers: 173 },
    { month: 'May', customers: 209 },
    { month: 'Jun', customers: 228 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="New customers per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Bar dataKey="customers" name="Customers" fill="var(--chart-1)" radius={8} />
  </BarChart>
</ResponsiveContainer>
