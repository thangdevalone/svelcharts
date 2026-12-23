<script lang="ts">
  import { Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { week: 'W1', email: 220, search: 340, ads: 150 },
    { week: 'W2', email: 260, search: 365, ads: 190 },
    { week: 'W3', email: 245, search: 410, ads: 120 },
    { week: 'W4', email: 310, search: 455, ads: 175 },
  ];
  let hidden = $state<string[]>([]);

  function toggle(key: string) {
    hidden = hidden.includes(key) ? hidden.filter((other) => other !== key) : [...hidden, key];
  }
</script>

<ResponsiveContainer width="100%" height={280}>
  <LineChart {data} title="Visitors by source">
    <XAxis dataKey="week" tickLine={false} padding={{ left: 10, right: 10 }} />
    <YAxis axisLine={false} tickLine={false} width={40} domain={[0, 500]} tickCount={6} />
    <Tooltip />
    <Legend verticalAlign="top" height={44} itemSorter={null}>
      {#snippet content({ payload })}
        {#each payload as { dataKey, value, color, inactive } (dataKey)}
          <button type="button" aria-pressed={!inactive} onclick={() => toggle(String(dataKey))}>
            <span style:background={inactive ? '#c5ccd9' : color}></span>{value}
          </button>
        {/each}
      {/snippet}
    </Legend>
    <Line dataKey="search" name="Search" stroke="#ff3e00" strokeWidth={2} hide={hidden.includes('search')} />
    <Line dataKey="email" name="E-mail" stroke="#ffab2e" strokeWidth={2} hide={hidden.includes('email')} />
    <Line dataKey="ads" name="Ads" stroke="#22262f" strokeWidth={2} hide={hidden.includes('ads')} />
  </LineChart>
</ResponsiveContainer>

<style>
  button {
    margin: 0 0.4rem 0 0;
    padding: 0.25rem 0.7rem;
    border: 1px solid #e6e7eb;
    border-radius: 99px;
    background: none;
    color: #14161f;
    font: inherit;
    cursor: pointer;
  }
  button[aria-pressed='false'] {
    color: #66718a;
    text-decoration: line-through;
  }
  span {
    display: inline-block;
    width: 0.6rem;
    height: 0.6rem;
    margin-right: 0.4rem;
    border-radius: 50%;
  }
</style>
