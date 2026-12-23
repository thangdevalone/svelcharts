<script lang="ts">
  import { Bar, BarChart, CartesianGrid, Rectangle, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', downloads: 420 },
    { month: 'Feb', downloads: 465 },
    { month: 'Mar', downloads: 510 },
    { month: 'Apr', downloads: 690, fill: 'var(--chart-1)' },
    { month: 'May', downloads: 575 },
    { month: 'Jun', downloads: 540 },
  ];
  const best = 'Apr';
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Downloads per month">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" />
    <Bar dataKey="downloads" name="Downloads" fill="var(--chart-2)">
      {#snippet shape({ x, y, width, height, fill, payload })}
        {#if payload.month === best}
          <Rectangle
            {x}
            {y}
            {width}
            {height}
            radius={8}
            {fill}
            fillOpacity={0.85}
            stroke="var(--chart-3)"
            strokeWidth={2}
            strokeDasharray="4 4"
          />
        {:else}
          <Rectangle {x} {y} {width} {height} radius={8} {fill} />
        {/if}
      {/snippet}
    </Bar>
  </BarChart>
</ResponsiveContainer>
