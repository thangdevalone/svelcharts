<script lang="ts">
  import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';
  import ChartLegend from '../ChartLegend.svelte';

  // 90 days of visitors, made up from slow growth, quiet weekends and some noise.
  const data = Array.from({ length: 90 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 3, 2 + i));
    const noise = (seed: number) => Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;
    const activity = [0.62, 1, 1.08, 1.05, 1, 0.9, 0.68][day.getUTCDay()]!;
    return {
      date: day.toISOString().slice(0, 10),
      desktop: Math.round((210 + i + 35 * Math.sin(i / 11) + 70 * noise(12.9898)) * activity),
      mobile: Math.round((150 + 0.9 * i + 30 * Math.cos(i / 9) + 60 * noise(78.233)) * activity),
    };
  });
  const day = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatDay = (date: unknown) => day.format(new Date(String(date)));

  let days = $state(90);
  const shown = $derived(data.slice(-days));
  const total = $derived(shown.reduce((sum, { desktop, mobile }) => sum + desktop + mobile, 0));
  const id = $props.id();
</script>

<header>
  <p><strong>{total.toLocaleString('en')}</strong> visitors in {days} days</p>
  <div role="group" aria-label="Time range">
    {#each [7, 30, 90] as range (range)}
      <button type="button" aria-pressed={days === range} onclick={() => (days = range)}>{range} days</button>
    {/each}
  </div>
</header>

<div class="chart">
  <ResponsiveContainer width="100%" height={270} initialDimension={{ width: 1100, height: 270 }}>
    <AreaChart data={shown} margin={{ top: 5, right: 16, bottom: 0, left: 16 }} title="Visitors per day">
      <defs>
        <linearGradient id="{id}-desktop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stop-color="var(--chart-2)" stop-opacity="0.7" />
          <stop offset="95%" stop-color="var(--chart-2)" stop-opacity="0.08" />
        </linearGradient>
        <linearGradient id="{id}-mobile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stop-color="var(--chart-1)" stop-opacity="0.7" />
          <stop offset="95%" stop-color="var(--chart-1)" stop-opacity="0.08" />
        </linearGradient>
      </defs>
      <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
      <XAxis
        dataKey="date"
        tickLine={false}
        axisLine={false}
        tickMargin={10}
        minTickGap={32}
        interval="equidistantPreserveStart"
        tickFormatter={formatDay}
      />
      <Tooltip variant="card" labelFormatter={formatDay} />
      <Legend>
        {#snippet content({ payload })}<ChartLegend {payload} />{/snippet}
      </Legend>
      <Area
        type="monotone"
        dataKey="mobile"
        name="Mobile"
        stackId="all"
        stroke="var(--chart-1)"
        fill="url(#{id}-mobile)"
        fillOpacity={1}
        animationDuration={600}
      />
      <Area
        type="monotone"
        dataKey="desktop"
        name="Desktop"
        stackId="all"
        stroke="var(--chart-2)"
        fill="url(#{id}-desktop)"
        fillOpacity={1}
        animationDuration={600}
      />
    </AreaChart>
  </ResponsiveContainer>
</div>

<style>
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  p {
    margin: 0;
    color: #676c7a;
    font-size: 0.9rem;
  }
  strong {
    color: #14161f;
    font-size: 1.75rem;
    font-weight: 650;
    letter-spacing: -0.03em;
  }
  div[role='group'] {
    display: flex;
    padding: 3px;
    border: 1px solid #e6e7eb;
    border-radius: 99px;
  }
  button {
    padding: 0.3rem 0.8rem;
    border: 0;
    border-radius: 99px;
    color: #676c7a;
    background: none;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    color: #fff;
    background: #14161f;
  }
</style>
