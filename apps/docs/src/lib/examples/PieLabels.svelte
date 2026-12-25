<script lang="ts">
  import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { name: 'Search', value: 48, fill: '#ff3e00' },
    { name: 'Direct', value: 27, fill: '#a32c00' },
    { name: 'Social', value: 16, fill: '#22262f' },
    { name: 'E-mail', value: 9, fill: '#66718a' },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <PieChart title="Where visitors come from">
    <Tooltip />
    <Pie
      {data}
      dataKey="value"
      outerRadius="62%"
      stroke="#fff"
      strokeWidth={2}
      label={{
        width: 46,
        fontSize: 12,
        formatter: (_, sector) => `${sector.name} ${Math.round((sector.percent ?? 0) * 100)}%`,
      }}
    />
  </PieChart>
</ResponsiveContainer>
