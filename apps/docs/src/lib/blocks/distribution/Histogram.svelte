<script lang="ts">
  import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  // 1,000 response times, made up: many are fast, few are slow.
  const noise = (i: number, seed: number) => Math.abs(Math.sin((i + 1) * seed) * 43758.5453) % 1;
  const times = Array.from(
    { length: 1000 },
    (_, i) => 40 + 130 * -Math.log(1 - 0.98 * noise(i, 12.9898) * noise(i, 4.1414)) * 2,
  );

  const step = 40;
  const counts = new Map<number, number>();
  for (const time of times) {
    const from = Math.floor(time / step) * step;
    counts.set(from, (counts.get(from) ?? 0) + 1);
  }
  const data = Array.from({ length: 12 }, (_, i) => ({
    from: (i + 1) * step,
    requests: counts.get((i + 1) * step) ?? 0,
  }));
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <BarChart {data} barCategoryGap={1} margin={{ top: 5, right: 5, bottom: 0, left: 0 }} title="Response times">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis dataKey="from" tickLine={false} axisLine={false} tickMargin={10} minTickGap={20} unit=" ms" />
    <YAxis tickLine={false} axisLine={false} width={34} />
    <Tooltip variant="card" labelFormatter={(from) => `${from} to ${Number(from) + step} ms`} />
    <Bar dataKey="requests" name="Requests" fill="var(--chart-1)" radius={[3, 3, 0, 0]} />
  </BarChart>
</ResponsiveContainer>
