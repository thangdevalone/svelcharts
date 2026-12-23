<script lang="ts">
  import {
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
  } from 'svelcharts';

  const data = [
    { topic: 'Food', score: 88 },
    { topic: 'Service', score: 92 },
    { topic: 'Rooms', score: 79 },
    { topic: 'Location', score: 95 },
    { topic: 'Price', score: 71 },
    { topic: 'Quiet', score: 64 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="84%" title="What guests think of the hotel">
    <PolarGrid gridType="circle" stroke="#e4e4e8" />
    <PolarAngleAxis dataKey="topic" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
    <Tooltip variant="card" />
    <Radar
      dataKey="score"
      name="Score"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.35}
    />
  </RadarChart>
</ResponsiveContainer>
