<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  // Three months of page views, made up from a slow rise, two waves and some noise.
  const data = Array.from({ length: 91 }, (_, i) => {
    const day = new Date(Date.UTC(2026, 3, 1 + i));
    const noise = (seed: number) => Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;
    return {
      date: day.toISOString().slice(0, 10),
      website: Math.round(260 + 3.2 * i + 90 * Math.sin(i / 8) + 130 * noise(12.9898)),
      app: Math.round(210 + 3 * i + 50 * Math.cos(i / 6) + 110 * noise(78.233)),
    };
  });
  const series = [
    { key: 'website', name: 'Website' },
    { key: 'app', name: 'App' },
  ] as const;
  const total = (key: 'website' | 'app') => data.reduce((sum, entry) => sum + entry[key], 0).toLocaleString('en');
  const day = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatDay = (date: unknown) => day.format(new Date(String(date)));

  let active = $state.raw<(typeof series)[number]>(series[0]);
</script>

<header>
  <div>
    <h3>Page views</h3>
    <p>Every day of the last 3 months</p>
  </div>
  {#each series as item (item.key)}
    <button type="button" aria-pressed={active === item} onclick={() => (active = item)}>
      <span>{item.name}</span>
      <strong>{total(item.key)}</strong>
    </button>
  {/each}
</header>

<div class="chart">
  <ResponsiveContainer width="100%" height={260} initialDimension={{ width: 1100, height: 260 }}>
    <LineChart {data} margin={{ top: 5, right: 12, bottom: 0, left: 12 }} title="Page views per day">
      <CartesianGrid vertical={false} stroke="#ededf0" />
      <XAxis
        dataKey="date"
        tickLine={false}
        axisLine={false}
        tickMargin={10}
        minTickGap={32}
        tickFormatter={formatDay}
      />
      <Tooltip variant="card" indicator="line" labelFormatter={formatDay} />
      <Line
        type="monotone"
        dataKey={active.key}
        name={active.name}
        stroke="var(--chart-1)"
        strokeWidth={2}
        dot={false}
      />
    </LineChart>
  </ResponsiveContainer>
</div>

<style>
  header {
    display: flex;
    border-bottom: 1px solid #e4e4e8;
  }
  header div {
    flex: 1;
    align-self: center;
    padding: 1.1rem 1.5rem;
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
  button {
    display: grid;
    align-content: center;
    gap: 0.2rem;
    min-width: 10rem;
    padding: 1.1rem 1.75rem;
    border: 0;
    border-left: 1px solid #e4e4e8;
    color: #14161f;
    background: none;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    background: #f6f6f7;
  }
  span {
    color: #71717a;
    font-size: 0.75rem;
  }
  strong {
    font-size: 1.75rem;
    font-weight: 650;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .chart {
    padding: 1.5rem 0.75rem 1rem;
  }
  @media (max-width: 640px) {
    header {
      flex-wrap: wrap;
    }
    header div {
      flex-basis: 100%;
      border-bottom: 1px solid #e4e4e8;
    }
    button {
      flex: 1;
      min-width: 0;
      padding: 0.9rem 1.25rem;
    }
    button:first-of-type {
      border-left: 0;
    }
    strong {
      font-size: 1.35rem;
    }
  }
</style>
