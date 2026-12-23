<script lang="ts">
  import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { year: '2021', phone: 41, laptop: 35, tablet: 12 },
    { year: '2022', phone: 48, laptop: 33, tablet: 14 },
    { year: '2023', phone: 56, laptop: 34, tablet: 13 },
    { year: '2024', phone: 61, laptop: 31, tablet: 11 },
    { year: '2025', phone: 69, laptop: 30, tablet: 12 },
  ];
  let isShare = $state(false);
</script>

<label><input type="checkbox" bind:checked={isShare} /> As shares</label>

<ResponsiveContainer width="100%" height={280}>
  <AreaChart {data} stackOffset={isShare ? 'expand' : 'none'} title="Visits per device">
    <CartesianGrid vertical={false} />
    <XAxis dataKey="year" />
    <YAxis tickFormatter={(value) => (isShare ? `${Math.round(value * 100)}%` : value)} />
    <Tooltip />
    <Legend />
    <Area type="monotone" stackId="all" dataKey="phone" stroke="#3454d1" fill="#3454d1" />
    <Area type="monotone" stackId="all" dataKey="laptop" stroke="#0f766e" fill="#0f766e" />
    <Area type="monotone" stackId="all" dataKey="tablet" stroke="#d64216" fill="#d64216" />
  </AreaChart>
</ResponsiveContainer>
