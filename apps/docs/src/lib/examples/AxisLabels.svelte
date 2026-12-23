<script lang="ts">
  import { Line, LineChart, ResponsiveContainer, Text, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { city: 'Hanoi', rain: 1680 },
    { city: 'Ho Chi Minh City', rain: 1930 },
    { city: 'Singapore', rain: 2165 },
    { city: 'Kuala Lumpur', rain: 2430 },
    { city: 'Jakarta', rain: 1820 },
  ];
</script>

<ResponsiveContainer width="100%" height={280}>
  <LineChart {data} margin={{ left: 0, right: 20, bottom: 10 }} title="Rain per year">
    <XAxis dataKey="city" interval={0} height={50}>
      {#snippet tick({ x, y, payload })}
        <Text {x} {y} width={60} textAnchor="middle" verticalAnchor="start" fill="#666" value={payload.value} />
      {/snippet}
    </XAxis>
    <YAxis width={50} tickFormatter={(value) => `${value / 1000} m`} domain={[0, 3000]} />
    <Tooltip formatter={(value) => `${value} mm`} />
    <Line dataKey="rain" stroke="#ff3e00" strokeWidth={2} />
  </LineChart>
</ResponsiveContainer>
