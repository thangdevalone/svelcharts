<script lang="ts">
  import { Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { year: '2022', solar: 12, wind: 31, water: 22 },
    { year: '2023', solar: 18, wind: 34, water: 21 },
    { year: '2024', solar: 27, wind: 33, water: 23 },
    { year: '2025', solar: 36, wind: 39, water: 22 },
  ];
  const lines = [
    { key: 'solar', stroke: '#22262f' },
    { key: 'wind', stroke: '#ff3e00' },
    { key: 'water', stroke: '#ffab2e' },
  ];
  let hidden = $state<string[]>([]);

  function toggle(key: string) {
    hidden = hidden.includes(key) ? hidden.filter((other) => other !== key) : [...hidden, key];
  }
</script>

{#each lines as { key } (key)}
  <label><input type="checkbox" checked={!hidden.includes(key)} onchange={() => toggle(key)} /> {key}</label>
{/each}

<ResponsiveContainer width="100%" height={280}>
  <LineChart {data} title="Energy by source">
    <XAxis dataKey="year" />
    <YAxis />
    <Tooltip />
    <Legend onclick={(entry) => toggle(String(entry.dataKey))} />
    {#each lines as { key, stroke } (key)}
      <Line dataKey={key} {stroke} strokeWidth={2} hide={hidden.includes(key)} />
    {/each}
  </LineChart>
</ResponsiveContainer>
