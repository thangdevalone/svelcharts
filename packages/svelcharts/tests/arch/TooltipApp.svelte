<script lang="ts">
  import { Bar, BarChart, Line, LineChart, Tooltip, XAxis, type TooltipProps } from 'svelcharts-src/index.js';

  let { kind = 'bar', ...tooltip }: TooltipProps & { kind?: 'bar' | 'line' } = $props();

  const data = [
    { month: 'Jan', visits: 1200, orders: 30 },
    { month: 'Feb', visits: 3400, orders: 90 },
    { month: 'Mar', visits: 2100, orders: 60 },
  ];
</script>

{#if kind === 'bar'}
  <BarChart width={300} height={200} {data}>
    <XAxis dataKey="month" />
    <Tooltip {...tooltip} />
    <Bar dataKey="visits" name="Visits" fill="red" isAnimationActive={false} />
    <Bar dataKey="orders" name="Orders" fill="blue" isAnimationActive={false} />
  </BarChart>
{:else}
  <LineChart width={300} height={200} {data}>
    <XAxis dataKey="month" />
    <Tooltip {...tooltip} />
    <Line dataKey="visits" stroke="red" isAnimationActive={false} />
  </LineChart>
{/if}
