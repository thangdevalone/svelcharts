<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapDots, MapLines, MapMarkers } from 'svelcharts/map';

  const hanoi = { name: 'Hanoi', lon: 105.8, lat: 21 };
  const cities = [
    { name: 'Berlin', lon: 13.4, lat: 52.5 },
    { name: 'New York', lon: -74, lat: 40.7 },
    { name: 'San Francisco', lon: -122.4, lat: 37.8 },
    { name: 'São Paulo', lon: -46.6, lat: -23.5 },
    { name: 'Nairobi', lon: 36.8, lat: -1.3 },
    { name: 'Sydney', lon: 151.2, lat: -33.9 },
    { name: 'Tokyo', lon: 139.7, lat: 35.7 },
  ];
  const routes = cities.map(({ name, lon, lat }) => ({
    name: `Hanoi to ${name}`,
    from: [hanoi.lon, hanoi.lat],
    to: [lon, lat],
  }));
  let width = $state(1100);
</script>

<div bind:clientWidth={width}>
  <ResponsiveContainer width="100%" aspect={2.1} initialDimension={{ width: 1100, height: 524 }}>
    <MapChart zoomable projection="miller" title="Routes from Hanoi to seven cities">
      <MapDots spacing={width < 600 ? 4 : 8} />
      <MapLines data={routes} stroke="var(--chart-1)" />
      <MapMarkers data={cities} radius={width < 600 ? 3 : 5} fill="var(--chart-3)" />
      <MapMarkers data={[hanoi]} radius={width < 600 ? 4 : 7} fill="var(--chart-1)" pulse />
      <Tooltip variant="card" />
    </MapChart>
  </ResponsiveContainer>
</div>
