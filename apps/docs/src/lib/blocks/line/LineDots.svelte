<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', bookings: 118 },
    { month: 'Feb', bookings: 142 },
    { month: 'Mar', bookings: 187 },
    { month: 'Apr', bookings: 163 },
    { month: 'May', bookings: 214 },
    { month: 'Jun', bookings: 236 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 14, bottom: 0, left: 14 }} title="Bookings per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Line
      type="monotone"
      dataKey="bookings"
      name="Bookings"
      stroke="var(--chart-1)"
      strokeWidth={2}
      dot={{ r: 4, fill: 'var(--chart-1)' }}
      activeDot={{ r: 6 }}
    />
  </LineChart>
</ResponsiveContainer>
