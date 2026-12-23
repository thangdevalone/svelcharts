<script lang="ts">
  import { PolarAngleAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { area: 'Design', done: 94 },
    { area: 'Code', done: 85 },
    { area: 'Tests', done: 66 },
    { area: 'Docs', done: 78 },
    { area: 'Launch', done: 52 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="84%" title="Progress of the project">
    <PolarAngleAxis dataKey="area" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" formatter={(value) => `${value}%`} />
    <Radar
      dataKey="done"
      name="Done"
      fill="var(--chart-1)"
      fillOpacity={0.6}
      dot={{ r: 4, fill: 'var(--chart-1)', fillOpacity: 1, stroke: '#fff' }}
    />
  </RadarChart>
</ResponsiveContainer>
