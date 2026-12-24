<script lang="ts">
  import { ResponsiveContainer, SunburstChart, Tooltip } from 'svelcharts';

  const data = {
    name: 'World',
    children: [
      {
        name: 'Europe',
        value: 52,
        fill: 'var(--chart-3)',
        children: [
          { name: 'France', value: 22, fill: 'var(--chart-1)' },
          { name: 'Spain', value: 18, fill: 'var(--chart-4)' },
          { name: 'Italy', value: 12, fill: 'var(--chart-2)' },
        ],
      },
      {
        name: 'Asia',
        value: 31,
        fill: 'var(--chart-1)',
        children: [
          { name: 'Japan', value: 18, fill: 'var(--chart-4)' },
          { name: 'Vietnam', value: 13, fill: 'var(--chart-2)' },
        ],
      },
      {
        name: 'Africa',
        value: 17,
        fill: 'var(--chart-4)',
        children: [
          { name: 'Kenya', value: 10, fill: 'var(--chart-2)' },
          { name: 'Ghana', value: 7, fill: 'var(--chart-5)' },
        ],
      },
    ],
  };
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <SunburstChart
    stroke="#fff"
    {data}
    innerRadius={40}
    outerRadius={135}
    padding={3}
    label={false}
    title="Sales by region and country"
  >
    <Tooltip variant="card" formatter={(value) => `${value}%`} />
  </SunburstChart>
</ResponsiveContainer>
