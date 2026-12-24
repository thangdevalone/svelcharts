<script lang="ts">
  import { ResponsiveContainer, SunburstChart, Tooltip } from 'svelcharts';

  const data = {
    name: 'World',
    children: [
      {
        name: 'Europe',
        value: 52,
        fill: '#ff3e00',
        children: [
          { name: 'France', value: 22, fill: '#ff7a4d' },
          { name: 'Spain', value: 18, fill: '#ff9b78' },
          { name: 'Italy', value: 12, fill: '#ffd0bf' },
        ],
      },
      {
        name: 'Asia',
        value: 38,
        fill: '#ffab2e',
        children: [
          { name: 'Japan', value: 21, fill: '#ffc163' },
          { name: 'Vietnam', value: 17, fill: '#ffd798' },
        ],
      },
      { name: 'Africa', value: 10, fill: '#22262f' },
    ],
  };
</script>

<ResponsiveContainer width="100%" height={300}>
  <SunburstChart
    stroke="#fff"
    {data}
    innerRadius={45}
    ringPadding={3}
    padding={3}
    cornerRadius={4}
    title="Sales per region"
  >
    <Tooltip formatter={(value) => `${value}%`} />
  </SunburstChart>
</ResponsiveContainer>
