<script lang="ts">
  import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { taste: 'Body', espresso: 9, filter: 5 },
    { taste: 'Sweetness', espresso: 6, filter: 7 },
    { taste: 'Acidity', espresso: 4, filter: 8 },
    { taste: 'Bitterness', espresso: 8, filter: 3 },
    { taste: 'Aroma', espresso: 7, filter: 8 },
    { taste: 'Aftertaste', espresso: 8, filter: 6 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <RadarChart {data} outerRadius="84%" title="The taste of two coffees">
    <PolarGrid stroke="#e4e4e8" />
    <PolarAngleAxis dataKey="taste" axisLine={false} tickLine={false} tick={{ fill: '#71717a' }} />
    <Tooltip variant="card" />
    <Radar dataKey="espresso" name="Espresso" fill="var(--chart-2)" fillOpacity={0.7} />
    <Radar
      dataKey="filter"
      name="Filter"
      stroke="var(--chart-3)"
      strokeWidth={2}
      fill="var(--chart-1)"
      fillOpacity={0.35}
    />
  </RadarChart>
</ResponsiveContainer>
