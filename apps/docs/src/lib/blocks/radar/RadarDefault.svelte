<script lang="ts">
  import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { month: 'January', visitors: 186 },
    { month: 'February', visitors: 265 },
    { month: 'March', visitors: 237 },
    { month: 'April', visitors: 193 },
    { month: 'May', visitors: 209 },
    { month: 'June', visitors: 254 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="72%" title="Visitors per month">
    <PolarGrid stroke="#e4e4e8" />
    <PolarAngleAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" />
    <Radar dataKey="visitors" name="Visitors" fill="var(--chart-1)" fillOpacity={0.6} />
  </RadarChart>
</ResponsiveContainer>
