<script lang="ts">
  import { Legend, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';
  import ChartLegend from '../ChartLegend.svelte';

  const data = [
    { need: 'Price', ours: 72, theirs: 88 },
    { need: 'Speed', ours: 91, theirs: 68 },
    { need: 'Design', ours: 84, theirs: 75 },
    { need: 'Support', ours: 89, theirs: 57 },
    { need: 'Features', ours: 70, theirs: 82 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="72%" title="Our product and a rival">
    <PolarGrid stroke="#e4e4e8" />
    <PolarAngleAxis dataKey="need" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" />
    <Legend>
      {#snippet content({ payload })}<ChartLegend {payload} />{/snippet}
    </Legend>
    <Radar dataKey="theirs" name="Rival" fill="var(--chart-2)" fillOpacity={0.6} />
    <Radar
      dataKey="ours"
      name="Our product"
      stroke="var(--chart-1)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.2}
    />
  </RadarChart>
</ResponsiveContainer>
