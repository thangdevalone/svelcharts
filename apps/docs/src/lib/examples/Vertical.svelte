<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { depth: '0 m', oxygen: 9.1 },
    { depth: '5 m', oxygen: 8.4 },
    { depth: '10 m', oxygen: 6.2 },
    { depth: '15 m', oxygen: 3.9 },
    { depth: '20 m', oxygen: 2.8 },
  ];
</script>

<ResponsiveContainer width="100%" height={300}>
  <LineChart layout="vertical" {data} title="Oxygen by depth">
    <CartesianGrid horizontal={false} />
    <XAxis type="number" unit=" mg/l" tickCount={4} />
    <YAxis type="category" dataKey="depth" />
    <Tooltip />
    <Line type="monotone" dataKey="oxygen" stroke="#3454d1" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
