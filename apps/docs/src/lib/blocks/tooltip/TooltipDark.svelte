<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', coffee: 86, tea: 42 },
    { day: 'Tue', coffee: 92, tea: 38 },
    { day: 'Wed', coffee: 78, tea: 55 },
    { day: 'Thu', coffee: 104, tea: 47 },
    { day: 'Fri', coffee: 121, tea: 60 },
    { day: 'Sat', coffee: 64, tea: 35 },
  ];
</script>

<div>
  <ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
    <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Cups sold per day">
      <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
      <Tooltip variant="card" defaultIndex={1} />
      <Bar dataKey="tea" name="Tea" stackId="all" fill="var(--chart-1)" radius={[0, 0, 4, 4]} />
      <Bar dataKey="coffee" name="Coffee" stackId="all" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
</div>

<style>
  div {
    --tooltip-background: #14161f;
    --tooltip-color: #fff;
    --tooltip-border: #33363f;
  }
</style>
