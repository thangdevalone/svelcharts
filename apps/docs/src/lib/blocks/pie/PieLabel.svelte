<script lang="ts">
  import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { source: 'Search', visits: 4800, fill: 'var(--chart-1)' },
    { source: 'Direct', visits: 2700, fill: 'var(--chart-4)' },
    { source: 'Social', visits: 1600, fill: 'var(--chart-2)' },
    { source: 'Email', visits: 900, fill: 'var(--chart-5)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Visits by source">
    <Tooltip variant="card" />
    <Pie
      {data}
      dataKey="visits"
      nameKey="source"
      outerRadius="62%"
      stroke="#fff"
      strokeWidth={2}
      labelLine={false}
      label={{
        fill: '#71717a',
        // Narrow, so that the share goes below the name.
        width: 44,
        offsetRadius: 14,
        formatter: (_, { name, percent = 0 }) => `${name} ${Math.round(percent * 100)}%`,
      }}
    />
  </PieChart>
</ResponsiveContainer>
