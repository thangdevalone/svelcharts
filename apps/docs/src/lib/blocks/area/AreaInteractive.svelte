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
  const id = $props.id();
</script>

<header>
  <div>
    <h3>Visitors</h3>
    <p>Desktop and mobile, last {days} days</p>
  </div>
  <select bind:value={days} aria-label="Time range">
    <option value={90}>Last 90 days</option>
    <option value={30}>Last 30 days</option>
    <option value={7}>Last 7 days</option>
  </select>
</header>

<div class="chart">
  <ResponsiveContainer width="100%" height={270} initialDimension={{ width: 1100, height: 270 }}>
    <AreaChart data={shown} margin={{ top: 5, right: 28, bottom: 0, left: 28 }} title="Visitors per day">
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
      <CartesianGrid vertical={false} stroke="#ededf0" />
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
    padding: 1.1rem 1.5rem;
    border-bottom: 1px solid #e4e4e8;
  }
  h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
  }
  p {
    margin: 0.15rem 0 0;
    color: #71717a;
    font-size: 0.875rem;
  }
  select {
    padding: 0.45rem 0.6rem;
    border: 1px solid #e4e4e8;
    border-radius: 8px;
    color: #14161f;
    background: #fff;
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;
  }
  .chart {
    padding: 1.5rem 0.5rem 1.25rem;
  }
</style>
