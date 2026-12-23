<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'svelcharts';

  const data = [
    { day: 'Mon', online: 820, store: 430 },
    { day: 'Tue', online: 940, store: 390 },
    { day: 'Wed', online: 760, store: 520 },
    { day: 'Thu', online: 1120, store: 480 },
    { day: 'Fri', online: 1380, store: 690 },
    { day: 'Sat', online: 1510, store: 980 },
  ];
  const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }} title="Sales per day, in euros">
    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={10} />
    <Tooltip variant="card" defaultIndex={1}>
      {#snippet content({ label, payload })}
        <div class="card">
          <strong>{label}</strong>
          {#each payload as { name, value, color } (name)}
            <p><i style:background={color}></i>{name}<b>{euro.format(Number(value))}</b></p>
          {/each}
          <p class="total">Total<b>{euro.format(payload.reduce((sum, { value }) => sum + Number(value), 0))}</b></p>
        </div>
      {/snippet}
    </Tooltip>
    <Bar dataKey="store" name="In store" stackId="all" fill="var(--chart-1)" radius={[0, 0, 4, 4]} />
    <Bar dataKey="online" name="Online" stackId="all" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
  </BarChart>
</ResponsiveContainer>

<style>
  .card {
    display: grid;
    gap: 5px;
    min-width: 140px;
    padding: 8px 10px;
    border: 1px solid #e4e4e8;
    border-radius: 8px;
    color: #14161f;
    background: #fff;
    box-shadow: 0 8px 24px -6px rgb(0 0 0 / 0.18);
    font-size: 12px;
    line-height: 1.35;
  }
  strong,
  b {
    font-weight: 600;
  }
  p {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: #71717a;
  }
  i {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  b {
    margin-left: auto;
    color: #14161f;
    font-variant-numeric: tabular-nums;
  }
  .total {
    padding-top: 5px;
    border-top: 1px solid #e4e4e8;
    color: #14161f;
  }
</style>
