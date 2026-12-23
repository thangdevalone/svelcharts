<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const profit = [
    { month: 'Jan', value: 18 },
    { month: 'Feb', value: 12 },
    { month: 'Mar', value: -7 },
    { month: 'Apr', value: -14 },
    { month: 'May', value: 9 },
    { month: 'Jun', value: 23 },
  ];
  const data = profit.map((entry) => ({ ...entry, fill: entry.value < 0 ? 'var(--chart-2)' : 'var(--chart-1)' }));
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Profit and loss per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" formatter={(value) => `${value}k €`} />
    <ReferenceLine y={0} stroke="#c9c9d0" />
    <Bar dataKey="value" name="Profit" radius={4} />
  </BarChart>
</ResponsiveContainer>
