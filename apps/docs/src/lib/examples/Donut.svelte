<script lang="ts">
  import { Label, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { name: 'Rent', value: 950, fill: '#ff3e00' },
    { name: 'Food', value: 420, fill: '#ffb59c' },
    { name: 'Travel', value: 210, fill: '#ffab2e' },
    { name: 'Other', value: 170, fill: '#22262f' },
  ];
  const total = data.reduce((sum, entry) => sum + entry.value, 0);
</script>

<ResponsiveContainer width="100%" height={280}>
  <PieChart title="Spending per month">
    <Tooltip formatter={(value) => `€${value}`} />
    <Legend />
    <Pie {data} dataKey="value" innerRadius="62%" outerRadius="90%" paddingAngle={2} cornerRadius={6}>
      <Label value="€{total}" position="center" fontSize={24} fontWeight={700} fill="#14161f" />
    </Pie>
  </PieChart>
</ResponsiveContainer>
