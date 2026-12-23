<script lang="ts">
  import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { quarter: 'Q1', online: 42, shops: 65 },
    { quarter: 'Q2', online: 51, shops: 59 },
    { quarter: 'Q3', online: 66, shops: 54 },
    { quarter: 'Q4', online: 83, shops: 71 },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <BarChart {data} title="Sales per quarter">
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis dataKey="quarter" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Bar dataKey="online" fill="#ff3e00" radius={[4, 4, 0, 0]} />
    <Bar dataKey="shops" fill="#ffb59c" radius={[4, 4, 0, 0]} />
  </BarChart>
</ResponsiveContainer>
