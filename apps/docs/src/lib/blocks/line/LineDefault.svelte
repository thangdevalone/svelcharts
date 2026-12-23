<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', members: 164 },
    { month: 'Feb', members: 238 },
    { month: 'Mar', members: 221 },
    { month: 'Apr', members: 176 },
    { month: 'May', members: 243 },
    { month: 'Jun', members: 268 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <LineChart {data} margin={{ top: 10, right: 14, bottom: 0, left: 14 }} title="Active members per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Line type="monotone" dataKey="members" name="Members" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
  </LineChart>
</ResponsiveContainer>
