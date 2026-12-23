<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { week: 'W1', revenue: 18200 },
    { week: 'W2', revenue: 21400 },
    { week: 'W3', revenue: 19900 },
    { week: 'W4', revenue: 26750 },
    { week: 'W5', revenue: 25100 },
  ];
  const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
</script>

<ResponsiveContainer width="100%" height={240} initialDimension={{ width: 500, height: 240 }}>
  <LineChart {data} title="Revenue per week">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="week" tickLine={false} padding={{ left: 16, right: 16 }} />
    <YAxis width={62} axisLine={false} tickLine={false} tickFormatter={(value) => euro.format(value)} />
    <Tooltip defaultIndex={3}>
      {#snippet content({ label, payload })}
        <div class="card">
          <strong>{euro.format(Number(payload[0]?.value ?? 0))}</strong>
          <span>Week {String(label).slice(1)}</span>
        </div>
      {/snippet}
    </Tooltip>
    <Line type="monotone" dataKey="revenue" stroke="#ff3e00" strokeWidth={2.5} />
  </LineChart>
</ResponsiveContainer>

<style>
  .card {
    display: grid;
    padding: 0.5rem 0.75rem;
    border-radius: 8px;
    color: #fff;
    background: #14161f;
  }
</style>
