<script lang="ts">
  import { Bar, BarChart, CartesianGrid, modernDark, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', online: 142, store: 98 },
    { month: 'Feb', online: 168, store: 112 },
    { month: 'Mar', online: 195, store: 104 },
    { month: 'Apr', online: 187, store: 126 },
    { month: 'May', online: 224, store: 118 },
    { month: 'Jun', online: 251, store: 131 },
  ];
</script>

<div class="page">
  <ResponsiveContainer width="100%" height={230} initialDimension={{ width: 310, height: 230 }}>
    <!-- The theme gives colours, corners and texts. Nothing else is set. -->
    <BarChart {data} theme={modernDark} title="Orders per month, online and in store">
      <CartesianGrid vertical={false} />
      <XAxis dataKey="month" />
      <YAxis width={34} />
      <Tooltip variant="card" />
      <Bar dataKey="online" name="Online" />
      <Bar dataKey="store" name="In store" />
    </BarChart>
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
