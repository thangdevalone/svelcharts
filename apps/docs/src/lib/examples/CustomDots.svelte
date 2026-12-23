<script lang="ts">
  import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'svelcharts';

  const data = [54, 61, 47, 72, 68, 39, 77].map((score, i) => ({ run: `#${i + 1}`, score }));
  const target = 60;
</script>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Test score per run">
    <CartesianGrid vertical={false} />
    <XAxis dataKey="run" padding={{ left: 10, right: 10 }} />
    <YAxis domain={[0, 100]} />
    <Line dataKey="score" stroke="#8a94a8">
      {#snippet dot({ cx, cy, value })}
        <circle {cx} {cy} r="6" fill={Number(value) >= target ? '#0f766e' : '#d64216'} />
      {/snippet}
    </Line>
  </LineChart>
</ResponsiveContainer>
