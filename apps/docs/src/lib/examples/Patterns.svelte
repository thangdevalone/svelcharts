<script lang="ts">
  import {
    Bar,
    BarChart,
    CartesianGrid,
    gradients,
    Legend,
    linearGradient,
    pattern,
    patterns,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } from 'svelcharts';

  const data = [
    { quarter: 'Q1', actual: 42, plan: 40 },
    { quarter: 'Q2', actual: 51, plan: 48 },
    { quarter: 'Q3', actual: 47, plan: 55 },
    { quarter: 'Q4', actual: 64, plan: 60 },
  ];

  // Made once. The colour comes from the bar that uses it.
  const stripes = pattern(patterns.diagonal);
  const fade = linearGradient(gradients.fadeDown);
</script>

<ResponsiveContainer width="100%" height={280}>
  <BarChart {data} title="Actual and planned revenue">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="quarter" tickLine={false} />
    <YAxis axisLine={false} tickLine={false} width={32} />
    <Tooltip cursor={false} />
    <Legend />
    <Bar dataKey="actual" name="Actual" fill={{ color: '#3454d1', definition: fade }} />
    <Bar dataKey="plan" name="Plan" fill={{ color: '#d64216', definition: stripes }} />
  </BarChart>
</ResponsiveContainer>
