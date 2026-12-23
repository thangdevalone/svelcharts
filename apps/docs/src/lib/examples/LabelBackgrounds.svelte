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
    <CartesianGrid stroke="#e6e7eb" />
    <XAxis dataKey="month" tickLine={false} />
    <YAxis axisLine={false} tickLine={false} width={40} domain={[0, 400]} />
    <ReferenceLine y={250} stroke="#d64216" label={{ value: 'Goal', fill: '#d64216', background: true }} />
    <Line dataKey="users" stroke="#3454d1" strokeWidth={2}>
      <LabelList position="top" fill="white" background={{ fill: '#3454d1', rx: 8, padding: { x: 7, y: 2 } }} />
    </Line>
  </LineChart>
</ResponsiveContainer>
