<script lang="ts">
  import {
    CartesianGrid,
    LabelList,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { month: 'Jan', users: 120 },
    { month: 'Feb', users: 180 },
    { month: 'Mar', users: 160 },
    { month: 'Apr', users: 240 },
    { month: 'May', users: 310 },
  ];
</script>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Users per month" margin={{ top: 24, right: 24 }}>
    <CartesianGrid stroke="#e3e7ef" />
    <XAxis dataKey="month" tickLine={false} />
    <YAxis axisLine={false} tickLine={false} width={40} domain={[0, 400]} />
    <ReferenceLine y={250} stroke="#c2410c" label={{ value: 'Goal', fill: '#c2410c', background: true }} />
    <Line dataKey="users" stroke="#1f63d0" strokeWidth={2}>
      <LabelList position="top" fill="white" background={{ fill: '#1f63d0', rx: 8, padding: { x: 7, y: 2 } }} />
    </Line>
  </LineChart>
</ResponsiveContainer>
