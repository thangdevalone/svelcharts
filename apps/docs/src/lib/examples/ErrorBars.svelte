<script lang="ts">
  import { Bar, BarChart, ErrorBar, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { sample: 'A', mean: 42, error: 5 },
    { sample: 'B', mean: 58, error: [4, 9] },
    { sample: 'C', mean: 35, error: 3 },
    { sample: 'D', mean: 61, error: 7 },
  ];
</script>

<ResponsiveContainer width="100%" height={260}>
  <BarChart {data} title="Mean of each sample, with its error">
    <XAxis dataKey="sample" label={{ value: 'Sample', position: 'insideBottom', offset: -2 }} height={45} />
    <YAxis label={{ value: 'Growth in mm', angle: -90, position: 'insideLeft' }} />
    <Tooltip />
    <Bar dataKey="mean" fill="#ffb59c" barSize={48}>
      <ErrorBar dataKey="error" stroke="#14161f" />
    </Bar>
  </BarChart>
</ResponsiveContainer>
