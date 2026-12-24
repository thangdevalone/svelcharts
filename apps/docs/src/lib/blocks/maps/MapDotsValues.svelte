<script lang="ts">
  import { ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapDots } from 'svelcharts/map';

  const data = [
    { id: 'IND', value: 24 },
    { id: 'USA', value: 17 },
    { id: 'VNM', value: 12 },
    { id: 'IDN', value: 9 },
    { id: 'BRA', value: 8 },
    { id: 'DEU', value: 7 },
    { id: 'JPN', value: 6 },
    { id: 'NGA', value: 5 },
    { id: 'FRA', value: 5 },
    { id: 'AUS', value: 4 },
    { id: 'CAN', value: 3 },
  ];
</script>

<ResponsiveContainer width="100%" aspect={2.1} initialDimension={{ width: 1100, height: 524 }}>
  <MapChart title="Visitors by country">
    <MapDots {data} colors="var(--chart-1)" formatter={(value) => `${value}%`} />
    <Tooltip variant="card" />
  </MapChart>
</ResponsiveContainer>
