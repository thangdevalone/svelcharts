<script lang="ts">
  import { ResponsiveContainer, Tooltip, Treemap } from 'svelcharts';

  const data = [
    { name: 'Videos', size: 310, fill: 'var(--chart-3)', text: '#fff' },
    { name: 'Photos', size: 240, fill: 'var(--chart-2)', text: '#14161f' },
    { name: 'Projects', size: 180, fill: 'var(--chart-2)', text: '#14161f' },
    { name: 'Apps', size: 130, fill: 'var(--chart-5)', text: '#14161f' },
    { name: 'Music', size: 95, fill: 'var(--chart-5)', text: '#14161f' },
    { name: 'Mail', size: 60, fill: 'var(--chart-5)', text: '#14161f' },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <Treemap {data} dataKey="size" title="Used storage in gigabytes">
    {#snippet content({ x, y, width, height, depth, name, value, fill, text })}
      {#if depth > 0}
        <rect {x} {y} {width} {height} rx="8" fill={String(fill)} stroke="#fff" stroke-width="4" />
        <text x={x + 12} y={y + 22} fill={String(text)} font-weight="600">
          {name}
          <tspan x={x + 12} dy="16" font-weight="400">{value} GB</tspan>
        </text>
      {/if}
    {/snippet}
    <Tooltip variant="card" formatter={(value) => `${value} GB`} />
  </Treemap>
</ResponsiveContainer>
