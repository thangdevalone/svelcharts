<script lang="ts">
  import { ResponsiveContainer, SunburstChart, Tooltip } from 'svelcharts';

  const data = {
    name: 'World',
    children: [
      {
        name: 'Europe',
        value: 52,
        fill: '#1f63d0',
        children: [
          { name: 'France', value: 22, fill: '#5b8fe0' },
          { name: 'Spain', value: 18, fill: '#7ba5e8' },
          { name: 'Italy', value: 12, fill: '#a5c3f2' },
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
      { name: 'Africa', value: 10, fill: '#c2570c' },
    ],
  };
</script>

<ResponsiveContainer width="100%" height={300}>
  <SunburstChart {data} innerRadius={45} ringPadding={3} padding={3} cornerRadius={4} title="Sales per region">
    <Tooltip formatter={(value) => `${value}%`} />
  </SunburstChart>
</ResponsiveContainer>
