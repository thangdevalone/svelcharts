<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  const data = [32, 41, 38, 52, 49, 63].map((load, i) => ({ time: `${8 + i * 2}:00`, load }));
  const tick = { fill: 'var(--chart-text)' };
  const line = { stroke: 'var(--chart-line)' };
</script>

<div class="dark">
  <ResponsiveContainer width="100%" height={260}>
    <LineChart {data} title="Load during the day">
      <CartesianGrid vertical={false} stroke="var(--chart-line)" />
      <XAxis dataKey="time" {tick} axisLine={line} tickLine={line} />
      <YAxis {tick} axisLine={false} tickLine={false} unit="%" />
      <Tooltip
        cursor={line}
        contentStyle={{ background: '#1b2333', borderColor: 'var(--chart-line)', borderRadius: 8 }}
        labelStyle={{ color: 'var(--chart-text)' }}
      />
      <Line type="monotone" dataKey="load" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
    </LineChart>
  </ResponsiveContainer>
</div>

<style>
  .dark {
    --chart-text: #c3cbdc;
    --chart-line: #38445c;
    --chart-1: #7db0ff;
    background: #111827;
    border-radius: 8px;
    padding: 1rem;
  }
</style>
