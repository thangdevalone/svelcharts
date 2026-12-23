<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapDots } from 'svelcharts/map';

  const data = [
    { id: 'Vietnam', value: 42 },
    { id: 'Thailand', value: 31 },
    { id: 'Indonesia', value: 27 },
    { id: 'Malaysia', value: 18 },
    { id: 'Philippines', value: 15 },
    { id: 'Singapore', value: 9 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <MapChart area="southeastAsia" title="New shops in Southeast Asia">
    <MapDots {data} pattern="grid" square spacing={7} size={0.55} colors="var(--chart-1)" />
    <Tooltip variant="card" />
  </MapChart>
</ResponsiveContainer>
