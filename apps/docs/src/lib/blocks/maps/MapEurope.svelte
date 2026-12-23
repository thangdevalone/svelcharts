<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapMarkers, MapRegions } from 'svelcharts/map';

  const offices = [
    { name: 'Berlin', lon: 13.4, lat: 52.5, people: 96 },
    { name: 'Lyon', lon: 4.8, lat: 45.8, people: 58 },
    { name: 'Porto', lon: -8.6, lat: 41.2, people: 35 },
    { name: 'Tallinn', lon: 24.7, lat: 59.4, people: 25 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <MapChart area={[-13, 35, 34, 62]} projection="mercator" title="Offices in Europe">
    <MapRegions emptyFill="var(--chart-5)" />
    <MapMarkers data={offices} dataKey="people" radius={[4, 15]} fill="var(--chart-1)" fillOpacity={0.75} />
    <Tooltip variant="card" formatter={(value) => `${value} people`} />
  </MapChart>
</ResponsiveContainer>
