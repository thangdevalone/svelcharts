<script lang="ts">
  import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { day: 'Mon', calls: 82 },
    { day: 'Tue', calls: 74 },
    { day: 'Wed', calls: 69 },
    { day: 'Thu', calls: 71 },
    { day: 'Fri', calls: 58 },
    { day: 'Sat', calls: 34 },
    { day: 'Sun', calls: 27 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="72%" title="Calls per weekday">
    <PolarGrid stroke="#e4e4e8" />
    <PolarAngleAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" />
    <Radar
      dataKey="calls"
      name="Calls"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.25}
      dot={{ r: 4, fill: 'var(--chart-1)', fillOpacity: 1, stroke: '#fff' }}
    />
  </RadarChart>
</ResponsiveContainer>
