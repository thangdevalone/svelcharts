<script lang="ts">
  import { CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', reviews: 64 },
    { month: 'Feb', reviews: 81 },
    { month: 'Mar', reviews: 77 },
    { month: 'Apr', reviews: 92 },
    { month: 'May', reviews: 118 },
    { month: 'Jun', reviews: 124 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 28, right: 14, bottom: 0, left: 14 }} title="Reviews per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" indicator="line" />
    <Line
      type="monotone"
      dataKey="reviews"
      name="Reviews"
      stroke="var(--chart-1)"
      strokeWidth={2}
      dot={{ r: 4, fill: 'var(--chart-1)' }}
      activeDot={{ r: 6 }}
    >
      <LabelList position="top" offset={12} fill="#14161f" />
    </Line>
  </LineChart>
</ResponsiveContainer>
