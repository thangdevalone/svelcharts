<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'svelcharts';

  const data = [
    { step: 'Design', done: 100 },
    { step: 'Backend', done: 72 },
    { step: 'Frontend', done: 58 },
    { step: 'Texts', done: 35 },
    { step: 'Tests', done: 12 },
  ];
</script>

<ResponsiveContainer width="100%" height={240}>
  <BarChart {data} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 0 }} title="Progress of the project">
    <!-- The background is as long as the axis, so the axis has to end at 100. -->
    <XAxis type="number" domain={[0, 100]} hide />
    <YAxis type="category" dataKey="step" axisLine={false} tickLine={false} width={72} />
    <!-- A second axis writes the numbers in a column of their own. -->
    <YAxis
      yAxisId="numbers"
      orientation="right"
      type="category"
      dataKey="done"
      unit="%"
      axisLine={false}
      tickLine={false}
      width={48}
    />
    <Bar dataKey="done" fill="#ff3e00" barSize={12} radius={6} background={{ fill: '#e6e7eb', radius: 6 }} />
  </BarChart>
</ResponsiveContainer>
