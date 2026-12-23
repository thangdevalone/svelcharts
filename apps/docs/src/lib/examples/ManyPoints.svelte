<script lang="ts">
  import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  let level = 0;
  // The same numbers on the server and in the browser, or hydration would find another chart.
  const data = Array.from({ length: 10_000 }, (_, i) => {
    level += Math.sin(i * 12.9898) * 1.5 + Math.sin(i / 700);
    return { tick: i, level: Math.round(level * 10) / 10 };
  });
</script>

<ResponsiveContainer width="100%" height={260}>
  <LineChart {data} title="Ten thousand points">
    <XAxis dataKey="tick" />
    <YAxis />
    <Tooltip isAnimationActive={false} />
    <Line dataKey="level" stroke="#ff3e00" dot={false} isAnimationActive={false} />
  </LineChart>
</ResponsiveContainer>
