<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  let { title, unit, svelcharts, recharts }: { title: string; unit: string; svelcharts: number; recharts: number } =
    $props();

  const data = $derived([
    { library: 'svelcharts', value: svelcharts, fill: 'var(--chart-1)' },
    { library: 'Recharts', value: recharts, fill: 'color-mix(in oklab, var(--chart-1) 28%, #ffffff)' },
  ]);
</script>

<ResponsiveContainer width="100%" height={100} initialDimension={{ width: 580, height: 100 }}>
  <BarChart {data} layout="vertical" margin={{ top: 0, right: 80, bottom: 0, left: 0 }} {title}>
    <XAxis type="number" hide domain={[0, 'dataMax']} />
    <YAxis
      type="category"
      dataKey="library"
      width={100}
      axisLine={false}
      tickLine={false}
      tick={{ fill: '#14161f', fontSize: 15 }}
    />
    <Tooltip cursor={false} />
    <Bar
      dataKey="value"
      name={title}
      {unit}
      barSize={26}
      radius={[0, 5, 5, 0]}
      label={{
        position: 'right',
        formatter: (value) => `${value} ${unit}`,
        fill: '#14161f',
        fontSize: 15,
        fontWeight: 600,
      }}
    />
  </BarChart>
</ResponsiveContainer>
