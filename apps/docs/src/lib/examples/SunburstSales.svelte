<script lang="ts">
  import { ResponsiveContainer, SunburstChart, Tooltip } from 'svelcharts';

  const data = {
    name: 'World',
    children: [
      {
        name: 'Europe',
        value: 52,
        fill: '#3454d1',
        children: [
          { name: 'France', value: 22, fill: '#7186e0' },
          { name: 'Spain', value: 18, fill: '#8b9dea' },
          { name: 'Italy', value: 12, fill: '#c0cbf5' },
        ],
      },
      {
        name: 'Asia',
        value: 38,
        fill: '#0f766e',
        children: [
          { name: 'Japan', value: 21, fill: '#3b948d' },
          { name: 'Vietnam', value: 17, fill: '#6fb3ad' },
        ],
      },
      { name: 'Africa', value: 10, fill: '#d64216' },
    ],
  };
</script>

<ResponsiveContainer width="100%" height={300}>
  <SunburstChart {data} innerRadius={45} ringPadding={3} padding={3} cornerRadius={4} title="Sales per region">
    <Tooltip formatter={(value) => `${value}%`} />
  </SunburstChart>
</ResponsiveContainer>
