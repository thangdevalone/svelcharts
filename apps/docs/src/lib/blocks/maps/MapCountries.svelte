<script lang="ts">
  import { ColorLegend, ResponsiveContainer, Tooltip } from 'svelcharts';
  import { MapChart, MapRegions } from 'svelcharts/map';

  const customers = {
    IND: 92,
    USA: 88,
    VNM: 61,
    DEU: 47,
    BRA: 44,
    GBR: 39,
    JPN: 36,
    FRA: 34,
    IDN: 31,
    CAN: 27,
    AUS: 22,
    MEX: 21,
    ESP: 19,
    ITA: 18,
    KOR: 17,
    POL: 14,
    THA: 13,
    NGA: 12,
    ZAF: 11,
    TUR: 10,
    EGY: 9,
    ARG: 8,
    SWE: 8,
    PHL: 7,
    SGP: 6,
    KEN: 5,
    CHL: 4,
    NOR: 4,
    SAU: 4,
    NZL: 3,
    COL: 3,
    MAR: 2,
  };
  const data = Object.entries(customers).map(([id, value]) => ({ id, value }));
</script>

<ResponsiveContainer width="100%" aspect={2.1} initialDimension={{ width: 1100, height: 524 }}>
  <MapChart zoomable projection="equalEarth" title="Customers by country">
    <MapRegions {data} colors="var(--chart-1)" formatter={(value) => `${value}k`} />
    <Tooltip variant="card" />
  </MapChart>
</ResponsiveContainer>
<ColorLegend colors="var(--chart-1)" domain={[0, 92]} formatter={(value) => `${value}k`} />
