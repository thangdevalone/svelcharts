<script lang="ts">
  import { Bar, BarChart, BarStack, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { team: 'North', done: 34, open: 12, blocked: 3 },
    { team: 'East', done: 28, open: 19, blocked: 6 },
    { team: 'South', done: 41, open: 7, blocked: 2 },
    { team: 'West', done: 22, open: 15, blocked: 9 },
  ];
</script>

<ResponsiveContainer width="100%" height={280} initialDimension={{ width: 310, height: 280 }}>
  <BarChart {data} layout="vertical" title="Tasks per team">
    <XAxis type="number" hide />
    <YAxis type="category" dataKey="team" width={48} axisLine={false} tickLine={false} />
    <Tooltip />
    <Legend />
    <BarStack radius={8}>
      <Bar dataKey="done" fill="#3454d1" barSize={22} />
      <Bar dataKey="open" fill="#a9b8f0" barSize={22} />
      <Bar dataKey="blocked" fill="#d64216" barSize={22} />
    </BarStack>
  </BarChart>
</ResponsiveContainer>
