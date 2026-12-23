<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { age: '18–24', members: 145, fill: 'var(--chart-5)' },
    { age: '25–34', members: 268, fill: 'var(--chart-2)' },
    { age: '35–44', members: 231, fill: 'var(--chart-4)' },
    { age: '45–54', members: 186, fill: 'var(--chart-1)' },
    { age: '55+', members: 122, fill: 'var(--chart-3)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 20, bottom: 0, left: 20 }} title="Members per age group">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="age" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Line
      type="monotone"
      dataKey="members"
      name="Members"
      stroke="#d4d4da"
      strokeWidth={2}
      dot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
      activeDot={{ r: 8 }}
    />
  </LineChart>
</ResponsiveContainer>
