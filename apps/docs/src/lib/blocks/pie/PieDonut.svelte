<script lang="ts">
  import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { use: 'Heating', share: 52, fill: 'var(--chart-1)' },
    { use: 'Hot water', share: 18, fill: 'var(--chart-4)' },
    { use: 'Appliances', share: 15, fill: 'var(--chart-2)' },
    { use: 'Cooking', share: 9, fill: 'var(--chart-5)' },
    { use: 'Lighting', share: 6, fill: 'var(--chart-3)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Energy used at home">
    <Tooltip variant="card" formatter={(value) => `${value}%`} />
    <Pie {data} dataKey="share" nameKey="use" innerRadius="58%" outerRadius="92%" stroke="#fff" strokeWidth={3} />
  </PieChart>
</ResponsiveContainer>
