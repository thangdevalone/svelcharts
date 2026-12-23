<script lang="ts">
  import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { method: 'Card', orders: 540, fill: 'var(--chart-3)' },
    { method: 'PayPal', orders: 310, fill: 'var(--chart-1)' },
    { method: 'Invoice', orders: 180, fill: 'var(--chart-4)' },
    { method: 'Transfer', orders: 140, fill: 'var(--chart-2)' },
    { method: 'Gift card', orders: 70, fill: 'var(--chart-5)' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Orders by payment method">
    <Tooltip variant="card" />
    <Pie {data} dataKey="orders" nameKey="method" outerRadius="92%" stroke="#fff" strokeWidth={2} />
  </PieChart>
</ResponsiveContainer>
