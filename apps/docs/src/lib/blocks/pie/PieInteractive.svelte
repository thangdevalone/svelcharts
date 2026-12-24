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

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <PieChart title="Bookings per month">
    <Tooltip variant="card" />
    <Pie {data} dataKey="bookings" nameKey="month" innerRadius="62%" outerRadius="86%" stroke="#fff" strokeWidth={3}>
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

<div role="group" aria-label="Month">
  {#each data as { month, fill }, i (month)}
    <button type="button" aria-pressed={selected === i} aria-label={month} onclick={() => (selected = i)}>
      <i style:background={fill}></i>{month.slice(0, 3)}
    </button>
  {/each}
</div>

<style>
  div {
    display: flex;
    justify-content: space-between;
    margin-top: 1.25rem;
  }
  button {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.25rem 0.6rem;
    border: 1px solid transparent;
    border-radius: 99px;
    color: #676c7a;
    background: none;
    font: inherit;
    font-size: 0.8rem;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    color: #14161f;
    border-color: #cfd3dd;
  }
  i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
</style>
