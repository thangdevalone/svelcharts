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
    <PolarGrid stroke="#e6e7eb" />
    <PolarAngleAxis dataKey="skill" />
    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip />
    <Legend />
    <Radar dataKey="lena" name="Lena" stroke="#ff3e00" fill="#ff3e00" fillOpacity={0.25} strokeWidth={2} />
    <Radar dataKey="omar" name="Omar" stroke="#22262f" fill="#22262f" fillOpacity={0.2} strokeWidth={2} />
  </RadarChart>
</ResponsiveContainer>
