<script lang="ts">
  import { Bar, BarChart, BarStack, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { team: 'North', done: 34, open: 12, blocked: 3 },
    { team: 'East', done: 28, open: 19, blocked: 6 },
    { team: 'South', done: 41, open: 7, blocked: 2 },
    { team: 'West', done: 22, open: 15, blocked: 9 },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <BarChart {data} layout="vertical" title="Tasks per team">
    <XAxis type="number" />
    <YAxis type="category" dataKey="team" />
    <Tooltip />
    <Legend />
    <BarStack radius={6}>
      <Bar dataKey="done" fill="#0f766e" />
      <Bar dataKey="open" fill="#8a94a8" />
      <Bar dataKey="blocked" fill="#d64216" />
    </BarStack>
  </BarChart>
</ResponsiveContainer>
