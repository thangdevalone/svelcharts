<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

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
    { key: 'website', name: 'Website', color: 'var(--chart-1)' },
    { key: 'app', name: 'App', color: 'var(--chart-3)' },
  ] as const;
  const total = (key: 'website' | 'app') => data.reduce((sum, entry) => sum + entry[key], 0).toLocaleString('en');
  const day = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatDay = (date: unknown) => day.format(new Date(String(date)));

  let hidden = $state({ website: false, app: false });
</script>

<div class="series" role="group" aria-label="Lines to show">
  {#each series as { key, name, color } (key)}
    <button type="button" aria-pressed={!hidden[key]} onclick={() => (hidden[key] = !hidden[key])}>
      <i style:background={color}></i>
      {name}
      <strong>{total(key)}</strong>
    </button>
  {/each}
  <p>Page views in 3 months. Click a name to hide its line.</p>
</div>

<ResponsiveContainer width="100%" height={260} initialDimension={{ width: 1100, height: 260 }}>
  <LineChart {data} margin={{ top: 5, right: 12, bottom: 0, left: 0 }} title="Page views per day">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} minTickGap={32} tickFormatter={formatDay} />
    <YAxis tickLine={false} axisLine={false} width={40} tickCount={4} domain={[0, 800]} />
    <Tooltip variant="card" indicator="line" labelFormatter={formatDay} />
    {#each series as { key, name, color } (key)}
      <Line type="monotone" dataKey={key} {name} stroke={color} strokeWidth={2} dot={false} hide={hidden[key]} />
    {/each}
  </LineChart>
</ResponsiveContainer>

<style>
  .series {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-block: 0.35rem 1.5rem;
  }
  button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.9rem;
    border: 1px solid #dfe1e6;
    border-radius: 99px;
    color: #434857;
    background: none;
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }
  button[aria-pressed='false'] {
    color: #676c7a;
    border-style: dashed;
    text-decoration: line-through;
  }
  button[aria-pressed='false'] i {
    opacity: 0.35;
  }
  i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
  }
  strong {
    color: #14161f;
    font-weight: 650;
  }
  p {
    margin: 0 0 0 auto;
    color: #676c7a;
    font-size: 0.85rem;
  }
</style>
