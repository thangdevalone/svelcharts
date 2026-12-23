<script lang="ts">
  import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [32, 41, 38, 52, 49, 63].map((load, i) => ({ time: `${8 + i * 2}h`, load }));
  const tick = { fill: 'var(--chart-text)' };
  const contentStyle = { background: 'var(--chart-back)', borderColor: 'var(--chart-line)', borderRadius: 8 };

  let isDark = $state(true);
</script>

<label><input type="checkbox" bind:checked={isDark} /> Dark</label>
<div class={['chart', { dark: isDark }]}>
  <ResponsiveContainer width="100%" height={214} initialDimension={{ width: 470, height: 214 }}>
    <AreaChart {data} title="Load during the day">
      <CartesianGrid vertical={false} stroke="var(--chart-line)" />
      <XAxis dataKey="time" {tick} stroke="var(--chart-line)" tickLine={false} />
      <YAxis {tick} width={44} axisLine={false} tickLine={false} unit="%" />
      <Tooltip cursor={{ stroke: 'var(--chart-line)' }} {contentStyle} />
      <Area
        type="monotone"
        dataKey="load"
        stroke="var(--chart-1)"
        fill="var(--chart-1)"
        fillOpacity={0.25}
        strokeWidth={2}
      />
    </AreaChart>
  </ResponsiveContainer>
</div>

<style>
  .chart {
    --chart-1: #3454d1;
    --chart-text: #3b4660;
    --chart-line: #d5dbe7;
    --chart-back: #ffffff;
  }
  .chart.dark {
    --chart-1: #8fa4f5;
    --chart-text: #c3cbdc;
    --chart-line: #38445c;
    --chart-back: #14161f;
  }
  div {
    padding: 1rem 0.75rem 0.5rem;
    border: 1px solid var(--chart-line);
    border-radius: 10px;
    color: var(--chart-text);
    background: var(--chart-back);
  }
  div :global(div) {
    padding: 0;
    border: 0;
  }
  /* Beside the heading, so that the three charts line up. */
  label {
    position: absolute;
    top: 0;
    right: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
  }
  input {
    width: 1rem;
    height: 1rem;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
