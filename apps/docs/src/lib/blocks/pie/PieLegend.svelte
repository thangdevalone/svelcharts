<script lang="ts">
  import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';
  import ChartLegend from '../ChartLegend.svelte';

  const data = [
    { plan: 'Free', accounts: 620, fill: 'var(--chart-5)' },
    { plan: 'Starter', accounts: 410, fill: 'var(--chart-2)' },
    { plan: 'Team', accounts: 270, fill: 'var(--chart-1)' },
    { plan: 'Business', accounts: 130, fill: 'var(--chart-3)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Accounts by plan">
    <Tooltip variant="card" />
    <Legend itemSorter={null}>
      {#snippet content({ payload })}<ChartLegend {payload} />{/snippet}
    </Legend>
    <Pie {data} dataKey="accounts" nameKey="plan" outerRadius="92%" stroke="#fff" strokeWidth={2} />
  </PieChart>
</ResponsiveContainer>
