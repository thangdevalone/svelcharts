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
  let width = $state(1100);
  /** Pixels from dot to dot: finer on a phone. */
  const spacing = $derived(width < 600 ? 3 : 5);
</script>

<div bind:clientWidth={width}>
  <ResponsiveContainer width="100%" aspect={2} minHeight={260} initialDimension={{ width: 1100, height: 550 }}>
    <MapChart area={[78, -12, 152, 29]} title="New shops in Southeast Asia">
      <MapDots {data} pattern="grid" square {spacing} colors="var(--chart-1)" />
      <Tooltip variant="card" />
    </MapChart>
  </ResponsiveContainer>
</div>
