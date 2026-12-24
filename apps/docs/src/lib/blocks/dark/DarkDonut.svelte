<script lang="ts">
  import { Label, modernDark, Pie, PieChart, ResponsiveContainer, Tooltip } from 'svelcharts';

  const data = [
    { channel: 'Email', tickets: 486 },
    { channel: 'Chat', tickets: 372 },
    { channel: 'Phone', tickets: 214 },
    { channel: 'Forum', tickets: 132 },
  ];
</script>

<div class="page">
  <ResponsiveContainer width="100%" height={230} initialDimension={{ width: 310, height: 230 }}>
    <PieChart theme={modernDark} title="Support tickets by channel">
      <Tooltip variant="card" />
      <Pie {data} dataKey="tickets" nameKey="channel" innerRadius="66%" outerRadius="92%" paddingAngle={2}>
        <Label value="1,204" position="center" dy={-8} fontSize={28} fontWeight={650} fill="#f4f5f7" />
        <Label value="Tickets" position="center" dy={16} />
      </Pie>
    </PieChart>
  </ResponsiveContainer>
</div>

<style>
  .page {
    padding: 1rem;
    border-radius: 12px;
    color: #b4b9c6;
    background: #14161f;
  }
</style>
