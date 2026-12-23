<script lang="ts">
  import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'January', sales: 42, target: 40 },
    { month: 'February', sales: 38, target: 43 },
    { month: 'March', sales: 51, target: 46 },
    { month: 'April', sales: 47, target: 49 },
    { month: 'May', sales: 58, target: 52 },
    { month: 'June', sales: 64, target: 55 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <ComposedChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Sales and target per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <Tooltip variant="card" formatter={(value) => `€${value}k`} />
    <Bar dataKey="sales" name="Sales" fill="var(--chart-2)" radius={6} />
    <Line
      dataKey="target"
      name="Target"
      type="monotone"
      stroke="var(--chart-3)"
      strokeWidth={2}
      dot={{ r: 3, fill: 'var(--chart-3)' }}
    />
  </ComposedChart>
</ResponsiveContainer>
