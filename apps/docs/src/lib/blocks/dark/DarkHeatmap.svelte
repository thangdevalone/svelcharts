<script lang="ts">
  import { Heatmap, modernDark, ResponsiveContainer, Tooltip } from 'svelcharts';

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const data = days.flatMap((day, row) =>
    [8, 10, 12, 14, 16, 18].map((hour, i) => ({ day, hour: `${hour}:00`, visitors: 12 + ((row * 23 + i * 37) % 78) })),
  );
</script>

<div class="page">
  <ResponsiveContainer width="100%" height={230} initialDimension={{ width: 310, height: 230 }}>
    <Heatmap {data} theme={modernDark} xKey="hour" yKey="day" dataKey="visitors" radius={5} title="Visitors by hour">
      <Tooltip variant="card" />
    </Heatmap>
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
