<script lang="ts">
  import { Label, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'svelcharts';

  const data = [
    { month: 'January', bookings: 186, fill: 'var(--chart-1)' },
    { month: 'February', bookings: 305, fill: 'var(--chart-2)' },
    { month: 'March', bookings: 237, fill: 'var(--chart-3)' },
    { month: 'April', bookings: 173, fill: 'var(--chart-4)' },
    { month: 'May', bookings: 209, fill: 'var(--chart-5)' },
  ];

  let selected = $state(0);
  const bookings = $derived(data[selected]!.bookings);
</script>

<header>
  <div>
    <h3>Interactive</h3>
    <p>Bookings, January to May 2026</p>
  </div>
  <select bind:value={selected} aria-label="Month">
    {#each data as { month }, i (month)}
      <option value={i}>{month}</option>
    {/each}
  </select>
</header>

<div class="chart">
  <ResponsiveContainer width="100%" height={300} initialDimension={{ width: 340, height: 300 }}>
    <PieChart title="Bookings per month">
      <Tooltip variant="card" />
      <Pie {data} dataKey="bookings" nameKey="month" innerRadius="58%" outerRadius="82%" stroke="#fff" strokeWidth={3}>
        {#snippet shape({ index, isActive: _, isAnimating: __, payload: ___, ...sector })}
          <Sector {...sector} />
          {#if index === selected}
            <Sector
              {...sector}
              innerRadius={sector.outerRadius + 3}
              outerRadius={sector.outerRadius + 12}
              strokeWidth={2}
            />
          {/if}
        {/snippet}
        <Label value={bookings} position="center" dy={-8} fontSize={28} fontWeight={650} fill="#14161f" />
        <Label value="Bookings" position="center" dy={16} fill="#71717a" />
      </Pie>
    </PieChart>
  </ResponsiveContainer>
</div>

<style>
  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.5rem 1.5rem 0;
  }
  h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  p {
    margin: 0.2rem 0 0;
    color: #71717a;
    font-size: 0.875rem;
  }
  select {
    padding: 0.35rem 0.5rem;
    border: 1px solid #e4e4e8;
    border-radius: 8px;
    color: #14161f;
    background: #fff;
    font: inherit;
    font-size: 0.8rem;
  }
  .chart {
    padding: 1.25rem 1.5rem;
  }
</style>
