<script lang="ts">
  import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { hour: '0:00', cars: 40 },
    { hour: '3:00', cars: 18 },
    { hour: '6:00', cars: 96 },
    { hour: '9:00', cars: 210 },
    { hour: '12:00', cars: 164 },
    { hour: '15:00', cars: 178 },
    { hour: '18:00', cars: 232 },
    { hour: '21:00', cars: 105 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="72%" title="Cars per hour of the day">
    <PolarGrid gridType="circle" radialLines={false} fill="var(--chart-5)" fillOpacity={0.35} stroke="#fff" />
    <PolarAngleAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" />
    <Radar dataKey="cars" name="Cars" fill="var(--chart-1)" fillOpacity={0.65} />
  </RadarChart>
</ResponsiveContainer>
