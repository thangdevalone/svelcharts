<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { source: 'Search', visitors: 396, fill: 'var(--chart-3)' },
    { source: 'Direct', visitors: 304, fill: 'var(--chart-1)' },
    { source: 'Social', visitors: 236, fill: 'var(--chart-4)' },
    { source: 'E-mail', visitors: 175, fill: 'var(--chart-2)' },
    { source: 'Ads', visitors: 89, fill: 'var(--chart-5)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Visitors per source">
    <XAxis dataKey="source" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Bar dataKey="visitors" name="Visitors" radius={8} />
  </BarChart>
</ResponsiveContainer>
