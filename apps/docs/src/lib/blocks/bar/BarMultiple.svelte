<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'January', desktop: 186, mobile: 80 },
    { month: 'February', desktop: 305, mobile: 200 },
    { month: 'March', desktop: 237, mobile: 120 },
    { month: 'April', desktop: 73, mobile: 190 },
    { month: 'May', desktop: 209, mobile: 130 },
    { month: 'June', desktop: 214, mobile: 140 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} barGap={4} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Visitors per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      dataKey="month"
      tickLine={false}
      axisLine={false}
      tickMargin={10}
      tickFormatter={(month) => month.slice(0, 3)}
    />
    <Tooltip variant="card" indicator="dashed" />
    <Bar dataKey="desktop" name="Desktop" fill="var(--chart-2)" radius={4} />
    <Bar dataKey="mobile" name="Mobile" fill="var(--chart-1)" radius={4} />
  </BarChart>
</ResponsiveContainer>
