<script lang="ts">
  import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', visits: 4200, signups: 240 },
    { month: 'Feb', visits: 3800, signups: 310 },
    { month: 'Mar', visits: 5100, signups: 420 },
    { month: 'Apr', visits: 4700, signups: 390 },
    { month: 'May', visits: 6300, signups: 610 },
    { month: 'Jun', visits: 7100, signups: 780 },
  ];
</script>

<ResponsiveContainer width="100%" height={320}>
  <LineChart {data} margin={{ top: 10, right: 10, bottom: 0, left: 0 }} title="Visits and signups on two scales">
    <CartesianGrid yAxisId="visits" strokeDasharray="3 3" vertical={false} />
    <XAxis dataKey="month" />
    <YAxis yAxisId="visits" />
    <YAxis yAxisId="signups" orientation="right" width={40} />
    <Tooltip />
    <Legend />
    <Line yAxisId="visits" type="monotone" dataKey="visits" stroke="#1f63d0" strokeWidth={2} />
    <Line yAxisId="signups" type="monotone" dataKey="signups" stroke="#c2570c" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
