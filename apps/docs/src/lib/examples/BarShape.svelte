<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [
    { team: 'Red', points: 42, last: 35 },
    { team: 'Blue', points: 58, last: 61 },
    { team: 'Green', points: 37, last: 30 },
    { team: 'Black', points: 66, last: 48 },
    { team: 'White', points: 51, last: 55 },
  ];
</script>

<ResponsiveContainer width="100%" height={260}>
  <BarChart {data} title="Points per team">
    <CartesianGrid vertical={false} stroke="#e3e7ef" />
    <XAxis dataKey="team" tickLine={false} />
    <YAxis domain={[0, 80]} axisLine={false} tickLine={false} width={40} />
    <Tooltip cursor={false} />
    <Bar dataKey="points" name="Points">
      <!-- Runs once for every bar. payload is the data entry. -->
      {#snippet shape({ x, y, width, height, payload })}
        {const middle = $derived(x + width / 2)}
        {const color = $derived(payload.points >= payload.last ? '#0f766e' : '#c2410c')}
        <line x1={middle} x2={middle} y1={y + height} y2={y} stroke={color} stroke-width="2" />
        <circle cx={middle} cy={y} r="13" fill={color} />
        <text x={middle} {y} dy="0.35em" text-anchor="middle" fill="#fff" font-size="11">{payload.points}</text>
      {/snippet}
    </Bar>
  </BarChart>
</ResponsiveContainer>
