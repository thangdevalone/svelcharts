<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', calls: 96 },
    { day: 'Tue', calls: 71 },
    { day: 'Wed', calls: 84 },
    { day: 'Thu', calls: 58 },
    { day: 'Fri', calls: 77 },
    { day: 'Sat', calls: 32 },
    { day: 'Sun', calls: 25 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 14, bottom: 0, left: 14 }} title="Calls per day">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Line type="linear" dataKey="calls" name="Calls" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
  </LineChart>
</ResponsiveContainer>
