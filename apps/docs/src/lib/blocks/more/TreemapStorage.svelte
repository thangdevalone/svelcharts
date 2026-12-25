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
  /** About how wide a text is, to leave out what does not fit in its tile. */
  const widthOf = (text: string | number, fontSize: number) => String(text).length * fontSize * 0.58;
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <Treemap {data} dataKey="size" fill="var(--chart-1)" title="Used storage in gigabytes">
    <!-- One colour: the more storage, the stronger it is. -->
    {#snippet content({ x, y, width, height, depth, name, value })}
      {#if depth > 0}
        {@const isLargest = value === largest}
        {@const ink = isLargest ? '#fff' : '#14161f'}
        {@const isBig = value > 200 && width > 110 && height > 80}
        {@const pad = width > 80 ? 14 : 9}
        {@const isFlat = height < 58}
        {@const hasName = widthOf(name, 12) < width - 2 * pad}
        {@const middle = y + height / 2}
        <rect
          x={x + 1.5}
          y={y + 1.5}
          width={Math.max(width - 3, 0)}
          height={Math.max(height - 3, 0)}
          rx="10"
          fill="var(--chart-1)"
          fill-opacity={isLargest ? 1 : 0.1 + (0.5 * value) / largest}
        />
        <!-- A flat tile has its name and its value side by side. -->
        {#if hasName && height > 22}
          <text
            x={x + pad}
            y={isFlat ? middle : y + 24}
            dy={isFlat ? '0.35em' : 0}
            fill={ink}
            font-size="12"
            font-weight="500"
          >
            {name}
          </text>
        {/if}
        {#if isFlat ? height > 22 && widthOf(name + value, 13) < width - 2 * pad - 8 : widthOf(value, 15) < width - 2 * pad}
          <text
            x={isFlat ? x + width - pad : x + pad}
            y={isFlat ? middle : y + height - 14}
            dy={isFlat ? '0.35em' : 0}
            text-anchor={isFlat ? 'end' : 'start'}
            fill={ink}
            font-size={isBig ? 22 : isFlat ? 13 : 15}
            font-weight="650"
            letter-spacing="-0.02em"
          >
            {value}{#if isBig}<tspan font-size="12" font-weight="500" dx="3">GB</tspan>{/if}
          </text>
        {/if}
      {/if}
    {/snippet}
    <Tooltip variant="card" formatter={(value) => `${value} GB`} />
  </Treemap>
</ResponsiveContainer>
