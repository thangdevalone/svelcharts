<script lang="ts">
  import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', '2025': 3100, '2026': 4200 },
    { month: 'Feb', '2025': 3300, '2026': 3800 },
    { month: 'Mar', '2025': 3050, '2026': 5100 },
    { month: 'Apr', '2025': 3900, '2026': 4700 },
    { month: 'May', '2025': 4100, '2026': 6300 },
    { month: 'Jun', '2025': 4350, '2026': 7100 },
  ];
</script>

<ResponsiveContainer width="100%" height={320}>
  <LineChart {data} margin={{ top: 10, right: 20, bottom: 0, left: 0 }} title="Visits per month">
    <CartesianGrid strokeDasharray="3 3" vertical={false} />
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Line type="monotone" dataKey="2025" stroke="#8a94a8" strokeWidth={2} />
    <Line type="monotone" dataKey="2026" stroke="#1f63d0" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
