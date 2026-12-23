<script lang="ts">
  import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { skill: 'Speed', lena: 80, omar: 95 },
    { skill: 'Stamina', lena: 92, omar: 70 },
    { skill: 'Passing', lena: 74, omar: 62 },
    { skill: 'Shooting', lena: 58, omar: 88 },
    { skill: 'Defence', lena: 85, omar: 54 },
    { skill: 'Heading', lena: 66, omar: 73 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="84%" title="The skills of two players">
    <PolarGrid radialLines={false} stroke="#e4e4e8" />
    <PolarAngleAxis dataKey="skill" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" />
    <Radar dataKey="lena" name="Lena" stroke="var(--chart-2)" strokeWidth={2} fill="none" />
    <Radar dataKey="omar" name="Omar" stroke="var(--chart-1)" strokeWidth={2} fill="none" />
  </RadarChart>
</ResponsiveContainer>
