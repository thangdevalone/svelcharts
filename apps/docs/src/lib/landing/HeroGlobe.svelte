<!-- The first thing that a visitor sees: a globe that turns, and that can be turned. -->
<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { GlobeChart, MapDots, MapLines, MapMarkers } from 'svelcharts/map';

  const hanoi = { name: 'Hanoi', lon: 105.8, lat: 21 };
  const cities = [
    { name: 'Berlin', lon: 13.4, lat: 52.5 },
    { name: 'Nairobi', lon: 36.8, lat: -1.3 },
    { name: 'Dubai', lon: 55.3, lat: 25.2 },
    { name: 'Tokyo', lon: 139.7, lat: 35.7 },
    { name: 'Sydney', lon: 151.2, lat: -33.9 },
    { name: 'San Francisco', lon: -122.4, lat: 37.8 },
    { name: 'New York', lon: -74, lat: 40.7 },
    { name: 'São Paulo', lon: -46.6, lat: -23.5 },
  ];
  const routes = cities.map(({ name, lon, lat }) => ({
    name: `Hanoi to ${name}`,
    from: [hanoi.lon, hanoi.lat],
    to: [lon, lat],
  }));
</script>

<div class="globe">
  <ResponsiveContainer width="100%" aspect={1} initialDimension={{ width: 540, height: 540 }}>
    <GlobeChart rotate={[88, 16]} autoRotate={7} seaFill="var(--chart-1)" title="Routes from Hanoi on a globe">
      <MapDots emptyFill="#ffffffd9" />
      <MapLines data={routes} stroke="#fff" strokeWidth={1.5} strokeOpacity={0.5} flow="comet" />
      <MapMarkers data={cities} radius={4} fill="#fff" stroke="none" />
      <MapMarkers data={[hanoi]} radius={6} fill="#fff" stroke="none" pulse />
      <Tooltip variant="card" />
    </GlobeChart>
  </ResponsiveContainer>
</div>

<style>
  /* Routes that fly high leave the picture. */
  .globe :global(svg) {
    overflow: visible;
  }
</style>
