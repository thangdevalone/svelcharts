<script lang="ts">
  import { Label, Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { channel: 'Email', tickets: 486, fill: 'var(--chart-3)' },
    { channel: 'Chat', tickets: 372, fill: 'var(--chart-1)' },
    { channel: 'Phone', tickets: 214, fill: 'var(--chart-4)' },
    { channel: 'Forum', tickets: 132, fill: 'var(--chart-2)' },
  ];
  const total = data.reduce((sum, entry) => sum + entry.tickets, 0);
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Support tickets by channel">
    <Tooltip variant="card" />
    <Pie {data} dataKey="tickets" nameKey="channel" innerRadius="66%" outerRadius="92%" stroke="#fff" strokeWidth={3}>
      <Label
        value={total.toLocaleString('en')}
        position="center"
        dy={-8}
        fontSize={28}
        fontWeight={650}
        fill="#14161f"
      />
      <Label value="Tickets" position="center" dy={16} fill="#71717a" />
    </Pie>
  </PieChart>
</ResponsiveContainer>
