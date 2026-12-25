<script lang="ts">
  import { ResponsiveContainer, Tooltip, Treemap } from 'svelcharts';

  const groups = [
    { name: 'Media', colour: '#ff3e00', sizes: { Photos: 240, Videos: 310, Music: 95 } },
    { name: 'Work', colour: '#a32c00', sizes: { Projects: 180, Mail: 60 } },
    { name: 'System', colour: '#22262f', sizes: { Apps: 130, Cache: 45 } },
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
        <!-- A text is left out when its tile has no room for it. -->
        {@const letters = (width - 18) / 6.5}
        {#if height > 44 && name.length <= letters}
          <text x={x + 10} y={y + 22} fill="#fff" font-size="13">
            {name}
            {#if `${value} GB`.length <= letters}
              <tspan x={x + 10} dy="17" fill-opacity="0.85">{value} GB</tspan>
            {/if}
          </text>
        {/if}
      {/if}
    {/snippet}
    <Tooltip formatter={(value) => `${value} GB`} />
  </Treemap>
</ResponsiveContainer>
