<script lang="ts">
  import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { week: 'W1', revenue: 18200 },
    { week: 'W2', revenue: 21400 },
    { week: 'W3', revenue: 19900 },
    { week: 'W4', revenue: 26750 },
  ];
  const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
</script>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Weekly revenue">
    <XAxis dataKey="week" padding={{ left: 20, right: 20 }} />
    <YAxis width={70} tickFormatter={(value) => euro.format(value)} />
    <Tooltip cursor={{ stroke: '#ff3e00', strokeDasharray: '4 4' }}>
      {#snippet content({ label, payload })}
        <div class="card">
          <strong>{euro.format(Number(payload[0]?.value ?? 0))}</strong>
          <span>Week {String(label).slice(1)}</span>
        </div>
      {/snippet}
    </Tooltip>
    <Line dataKey="revenue" stroke="#ff3e00" strokeWidth={2} />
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
