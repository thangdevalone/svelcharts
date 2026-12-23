<script lang="ts">
  import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'svelcharts';

  const data = [
    { days: 12, chance: 85, value: 18 },
    { days: 18, chance: 62, value: 9 },
    { days: 24, chance: 74, value: 42 },
    { days: 31, chance: 58, value: 26 },
    { days: 38, chance: 66, value: 64 },
    { days: 45, chance: 41, value: 15 },
    { days: 52, chance: 49, value: 51 },
    { days: 60, chance: 30, value: 22 },
    { days: 67, chance: 36, value: 78 },
    { days: 76, chance: 18, value: 12 },
  ];
</script>

<ResponsiveContainer width="100%" height={230} initialDimension={{ width: 340, height: 230 }}>
  <ScatterChart margin={{ top: 10, right: 20, bottom: 0, left: 0 }} title="Open deals by age and chance">
    <CartesianGrid vertical={false} stroke="#c5c9d3" strokeDasharray="1 5" strokeLinecap="round" />
    <XAxis
      type="number"
      dataKey="days"
      name="Open for"
      unit=" days"
      domain={[0, 90]}
      ticks={[0, 30, 60, 90]}
      tickLine={false}
      axisLine={false}
      tickMargin={10}
    />
    <YAxis
      type="number"
      dataKey="chance"
      name="Chance"
      unit="%"
      domain={[0, 100]}
      tickLine={false}
      axisLine={false}
      width={42}
    />
    <ZAxis dataKey="value" name="Value" unit="k" range={[60, 900]} />
    <Tooltip variant="card" indicator="none" cursor={false} />
    <Scatter {data} name="Deals" fill="var(--chart-1)" fillOpacity={0.55} stroke="var(--chart-1)" />
  </ScatterChart>
</ResponsiveContainer>
