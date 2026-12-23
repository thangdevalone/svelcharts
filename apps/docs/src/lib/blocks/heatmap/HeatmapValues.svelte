<script lang="ts">
  import { Heatmap, ResponsiveContainer, Tooltip } from 'svelcharts';

  const share = {
    Jan: [100, 62, 48, 41, 37, 34],
    Feb: [100, 65, 51, 44, 39],
    Mar: [100, 61, 47, 40],
    Apr: [100, 68, 55],
    May: [100, 71],
    Jun: [100],
  };
  const data = Object.entries(share).flatMap(([month, values]) =>
    values.map((value, after) => ({ month, after, value })),
  );
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <Heatmap
    {data}
    xKey="after"
    yKey="month"
    colors="var(--chart-1)"
    label
    emptyFill="none"
    radius={6}
    xTick={(month) => `+${month}`}
    unit="%"
    title="Customers who came back"
  >
    <Tooltip variant="card" />
  </Heatmap>
</ResponsiveContainer>
