<script lang="ts">
  import { ResponsiveContainer, Tooltip, Treemap } from 'svelcharts';

  const groups = [
    { name: 'Media', colour: '#1f63d0', sizes: { Photos: 240, Videos: 310, Music: 95 } },
    { name: 'Work', colour: '#0f766e', sizes: { Projects: 180, Mail: 60 } },
    { name: 'System', colour: '#c2570c', sizes: { Apps: 130, Cache: 45 } },
  ];
  const data = groups.map(({ name, colour, sizes }) => ({
    name,
    children: Object.entries(sizes).map(([file, size]) => ({ name: file, size, fill: colour })),
  }));
</script>

<ResponsiveContainer width="100%" height={280}>
  <Treemap {data} dataKey="size" title="Disk space in gigabytes">
    {#snippet content({ x, y, width, height, name, value, children, fill })}
      {#if !children}
        <rect {x} {y} {width} {height} rx="6" fill={String(fill)} stroke="#fff" stroke-width="3" />
        {#if width > 62 && height > 40}
          <text x={x + 10} y={y + 22} fill="#fff" font-size="13">
            {name}
            <tspan x={x + 10} dy="17" fill-opacity="0.85">{value} GB</tspan>
          </text>
        {/if}
      {/if}
    {/snippet}
    <Tooltip formatter={(value) => `${value} GB`} />
  </Treemap>
</ResponsiveContainer>
