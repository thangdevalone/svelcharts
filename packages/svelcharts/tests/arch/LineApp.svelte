<script lang="ts" module>
  import type { TooltipContentProps } from 'svelcharts-src/index.js';

  export interface LineAppProps {
    data?: Record<string, unknown>[];
    width?: number;
    middle?: boolean;
    animate?: boolean;
    stroke?: string;
    yWidth?: number | 'auto';
    customTooltip?: boolean;
    onclick?: (state: { activeLabel?: string | number }) => void;
    onAnimationStart?: () => void;
    onAnimationEnd?: () => void;
  }
</script>

<script lang="ts">
  import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from 'svelcharts-src/index.js';

  let {
    data = [
      { name: 'A', uv: 400, pv: 240, amt: 100 },
      { name: 'B', uv: 300, pv: 139, amt: 200 },
      { name: 'C', uv: 200, pv: 980, amt: 300 },
      { name: 'D', uv: 278, pv: 390, amt: 150 },
    ],
    width = 500,
    middle = false,
    animate = false,
    stroke = 'red',
    yWidth,
    customTooltip = false,
    onclick,
    onAnimationStart,
    onAnimationEnd,
  }: LineAppProps = $props();
</script>

{#snippet content({ active, label, payload }: TooltipContentProps)}
  <div class="custom">{active ? `${label}: ${payload.map((entry) => entry.value).join()}` : ''}</div>
{/snippet}

<LineChart {data} {width} height={300} title="Traffic" {onclick}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="name" />
  <YAxis width={yWidth} />
  <Tooltip content={customTooltip ? content : undefined} />
  <Legend />
  <Line dataKey="uv" {stroke} isAnimationActive={animate} {onAnimationStart} {onAnimationEnd} />
  {#if middle}<Line dataKey="amt" isAnimationActive={false} />{/if}
  <Line dataKey="pv" stroke="blue" isAnimationActive={false} />
</LineChart>
