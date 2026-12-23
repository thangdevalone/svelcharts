<script lang="ts">
  import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { product: 'Shoes', sales: 420, fill: 'var(--chart-1)' },
    { product: 'Jackets', sales: 310, fill: 'var(--chart-2)' },
    { product: 'Shirts', sales: 240, fill: 'var(--chart-4)' },
    { product: 'Bags', sales: 160, fill: 'var(--chart-5)' },
  ];
  const best = data.reduce((a, b) => (b.sales > a.sales ? b : a));
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Sales by product">
    <Tooltip variant="card" />
    <Pie
      {data}
      dataKey="sales"
      nameKey="product"
      innerRadius="56%"
      outerRadius={({ product }) => (product === best.product ? '98%' : '86%')}
      stroke="#fff"
      strokeWidth={3}
    />
  </PieChart>
</ResponsiveContainer>
