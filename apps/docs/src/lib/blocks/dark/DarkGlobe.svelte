<script lang="ts">
  import { modernDark, ResponsiveContainer, Tooltip } from 'svelcharts';
  import { GlobeChart, MapDots, MapLines, MapMarkers } from 'svelcharts/map';

  const hanoi = { name: 'Hanoi', lon: 105.8, lat: 21 };
  const cities = [
    { name: 'Berlin', lon: 13.4, lat: 52.5 },
    { name: 'Nairobi', lon: 36.8, lat: -1.3 },
    { name: 'Dubai', lon: 55.3, lat: 25.2 },
    { name: 'Tokyo', lon: 139.7, lat: 35.7 },
    { name: 'Sydney', lon: 151.2, lat: -33.9 },
    { name: 'San Francisco', lon: -122.4, lat: 37.8 },
    { name: 'São Paulo', lon: -46.6, lat: -23.5 },
  ];
  const routes = cities.map(({ name, lon, lat }) => ({
    name: `Hanoi to ${name}`,
    from: [hanoi.lon, hanoi.lat],
    to: [lon, lat],
  }));
</script>

<div class="page">
  <ResponsiveContainer width="100%" height={300} initialDimension={{ width: 340, height: 300 }}>
    <GlobeChart theme={modernDark} rotate={[95, 18]} title="Routes from Hanoi on a globe">
      <MapDots />
      <MapLines data={routes} stroke="var(--chart-1)" />
      <MapMarkers data={cities} radius={3.5} fill="#fff" stroke="none" />
      <MapMarkers data={[hanoi]} radius={5} fill="var(--chart-1)" pulse />
      <Tooltip variant="card" />
    </GlobeChart>
  </ResponsiveContainer>
</div>

<style>
  .page {
    padding: 1rem;
    border-radius: 12px;
    color: #b4b9c6;
    background: #14161f;
  }
</style>
