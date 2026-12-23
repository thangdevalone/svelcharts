<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  let { title, unit, svelcharts, recharts }: { title: string; unit: string; svelcharts: number; recharts: number } =
    $props();

  const data = $derived([
    { library: 'svelcharts', value: svelcharts, fill: '#ff4d1f' },
    { library: 'Recharts', value: recharts, fill: '#6b789a' },
  ]);
</script>

<ResponsiveContainer width="100%" height={96} initialDimension={{ width: 500, height: 96 }}>
  <BarChart {data} layout="vertical" margin={{ top: 0, right: 80, bottom: 0, left: 0 }} {title}>
    <XAxis type="number" hide domain={[0, 'dataMax']} />
    <YAxis type="category" dataKey="library" width={80} axisLine={false} tickLine={false} tick={{ fill: '#c9d0e0' }} />
    <Tooltip cursor={false} />
    <Bar
      dataKey="value"
      name={title}
      {unit}
      barSize={26}
      radius={[0, 4, 4, 0]}
      label={{ position: 'right', formatter: (value) => `${value} ${unit}`, fill: '#fff', fontWeight: 600 }}
    />
  </BarChart>
</ResponsiveContainer>
