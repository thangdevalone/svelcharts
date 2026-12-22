<script lang="ts">
  import {
    Legend,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
  } from 'svelcharts';

  const data = [
    { skill: 'Speed', lena: 80, omar: 95 },
    { skill: 'Stamina', lena: 92, omar: 70 },
    { skill: 'Passing', lena: 74, omar: 62 },
    { skill: 'Shooting', lena: 58, omar: 88 },
    { skill: 'Defence', lena: 85, omar: 54 },
    { skill: 'Heading', lena: 66, omar: 73 },
  ];
</script>

<ResponsiveContainer width="100%" height={320}>
  <RadarChart {data} outerRadius="72%" title="Two players">
    <PolarGrid stroke="#e3e7ef" />
    <PolarAngleAxis dataKey="skill" />
    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip />
    <Legend />
    <Radar dataKey="lena" name="Lena" stroke="#1f63d0" fill="#1f63d0" fillOpacity={0.25} strokeWidth={2} />
    <Radar dataKey="omar" name="Omar" stroke="#c2570c" fill="#c2570c" fillOpacity={0.2} strokeWidth={2} />
  </RadarChart>
</ResponsiveContainer>
