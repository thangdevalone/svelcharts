<script lang="ts">
  import { ResponsiveContainer, Tooltip, Treemap } from 'svelcharts';

  const data = [
    { name: 'Videos', size: 310 },
    { name: 'Photos', size: 240 },
    { name: 'Projects', size: 180 },
    { name: 'Apps', size: 130 },
    { name: 'Music', size: 95 },
    { name: 'Mail', size: 60 },
  ];
  const largest = data[0]!.size;
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <Treemap {data} dataKey="size" title="Used storage in gigabytes">
    <!-- One colour: the more storage, the stronger it is. -->
    {#snippet content({ x, y, width, height, depth, name, value })}
      {#if depth > 0}
        {@const isLargest = value === largest}
        <rect
          x={x + 1.5}
          y={y + 1.5}
          width={Math.max(width - 3, 0)}
          height={Math.max(height - 3, 0)}
          rx="10"
          fill="var(--chart-1)"
          fill-opacity={isLargest ? 1 : 0.1 + (0.5 * value) / largest}
        />
        <text x={x + 14} y={y + 24} fill={isLargest ? '#fff' : '#14161f'} font-weight="500">{name}</text>
        <text
          x={x + 14}
          y={y + height - 14}
          fill={isLargest ? '#fff' : '#14161f'}
          font-size={value > 200 ? 22 : 15}
          font-weight="650"
          letter-spacing="-0.02em"
        >
          {value}{#if value > 200}<tspan font-size="12" font-weight="500" dx="3">GB</tspan>{/if}
        </text>
      {/if}
    {/snippet}
    <Tooltip variant="card" formatter={(value) => `${value} GB`} />
  </Treemap>
</ResponsiveContainer>
