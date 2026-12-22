<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { month: 'Jan', rent: 1200, food: 540, travel: 160 },
    { month: 'Feb', rent: 1200, food: 495, travel: 90 },
    { month: 'Mar', rent: 1200, food: 610, travel: 720 },
    { month: 'Apr', rent: 1250, food: 580, travel: 210 },
  ];
  const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
</script>

<ResponsiveContainer width="100%" height={280}>
  <BarChart {data} barSize={40} title="Spending per month">
    <CartesianGrid vertical={false} stroke="#e3e7ef" />
    <XAxis dataKey="month" tickLine={false} />
    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => euro.format(value)} />
    <Tooltip cursor={{ fill: '#f6f8fb', stroke: 'none' }} defaultIndex={2}>
      {#snippet content({ label, payload })}
        <table>
          <thead><tr><th colspan="2">{label}</th></tr></thead>
          <tbody>
            {#each payload as { name, value, color } (name)}
              <tr><th style:border-color={color}>{name}</th><td>{euro.format(Number(value))}</td></tr>
            {/each}
            <tr>
              <th>Total</th>
              <td>{euro.format(payload.reduce((sum, { value }) => sum + Number(value), 0))}</td>
            </tr>
          </tbody>
        </table>
      {/snippet}
    </Tooltip>
    <Bar stackId="all" dataKey="rent" name="Rent" fill="#1f63d0" />
    <Bar stackId="all" dataKey="food" name="Food" fill="#8fb4ee" />
    <Bar stackId="all" dataKey="travel" name="Travel" fill="#c2570c" />
  </BarChart>
</ResponsiveContainer>

<style>
  table {
    width: 10rem;
    padding: 0.5rem 0.7rem;
    border: 1px solid #e3e7ef;
    border-radius: 8px;
    border-collapse: separate;
    border-spacing: 0 0.2rem;
    background: #fff;
    color: #14213d;
    font-size: 13px;
  }
  th,
  td {
    padding: 0;
    border: 0;
    color: inherit;
    font-size: inherit;
    text-align: left;
  }
  tbody th {
    padding-left: 0.5rem;
    border-left: 3px solid transparent;
    color: #66718a;
    font-weight: 400;
  }
  td {
    font-weight: 600;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
</style>
