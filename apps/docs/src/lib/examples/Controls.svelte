<script lang="ts">
  import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const all = Array.from({ length: 30 }, (_, i) => ({
    day: `${i + 1} June`,
    orders: Math.round(60 + i + 18 * Math.sin(i * 0.9)),
  }));
  let days = $state(14);
  let kind = $state<'bars' | 'line'>('bars');
  const data = $derived(all.slice(-days));
</script>

<form>
  <label>
    Period
    <select bind:value={days}>
      {#each [7, 14, 30] as count (count)}<option value={count}>{count} days</option>{/each}
    </select>
  </label>
  <label><input type="radio" bind:group={kind} value="bars" /> Bars</label>
  <label><input type="radio" bind:group={kind} value="line" /> Line</label>
</form>

<ResponsiveContainer width="100%" height={240}>
  <ComposedChart {data} title="Orders in the last {days} days">
    <CartesianGrid vertical={false} stroke="#e6e7eb" />
    <XAxis dataKey="day" tickLine={false} minTickGap={16} />
    <YAxis axisLine={false} tickLine={false} width={40} />
    <Tooltip />
    {#if kind === 'bars'}
      <Bar dataKey="orders" name="Orders" fill="#ff3e00" radius={[4, 4, 0, 0]} />
    {:else}
      <Line dataKey="orders" name="Orders" stroke="#ff3e00" strokeWidth={2} dot={false} />
    {/if}
  </ComposedChart>
</ResponsiveContainer>

<style>
  form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    margin-bottom: 0.75rem;
  }
</style>
