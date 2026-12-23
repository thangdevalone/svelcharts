<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { hour: '8:00', staff: 3 },
    { hour: '10:00', staff: 5 },
    { hour: '12:00', staff: 9 },
    { hour: '14:00', staff: 6 },
    { hour: '16:00', staff: 6 },
    { hour: '18:00', staff: 11 },
    { hour: '20:00', staff: 11 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 14, bottom: 0, left: 14 }} title="Staff at work during the day">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="hour" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Line type="stepAfter" dataKey="staff" name="Staff" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
  </LineChart>
</ResponsiveContainer>
