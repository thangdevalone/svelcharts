<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { topic: 'Billing', tickets: 184 },
    { topic: 'Login', tickets: 156 },
    { topic: 'Shipping', tickets: 132 },
    { topic: 'Returns', tickets: 98 },
    { topic: 'Account', tickets: 67 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart
    {data}
    layout="vertical"
    margin={{ top: 0, right: 5, bottom: 0, left: 0 }}
    title="Support tickets per topic"
  >
    <XAxis type="number" hide />
    <YAxis type="category" dataKey="topic" tickLine={false} axisLine={false} tickMargin={8} width={64} />
    <Tooltip variant="card" />
    <Bar dataKey="tickets" name="Tickets" fill="var(--chart-1)" radius={6} />
  </BarChart>
</ResponsiveContainer>
