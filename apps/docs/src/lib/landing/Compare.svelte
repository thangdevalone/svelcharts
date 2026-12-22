<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  let { title, unit, svelcharts, recharts }: { title: string; unit: string; svelcharts: number; recharts: number } =
    $props();

  const data = $derived([
    { library: 'svelcharts', value: svelcharts, fill: '#1f63d0' },
    { library: 'Recharts', value: recharts, fill: '#a3adc2' },
  ]);
</script>

<ResponsiveContainer width="100%" height={110} initialDimension={{ width: 460, height: 110 }}>
  <BarChart {data} layout="vertical" margin={{ top: 0, right: 80, bottom: 0, left: 0 }} {title}>
    <XAxis type="number" hide domain={[0, 'dataMax']} />
    <YAxis type="category" dataKey="library" width={80} axisLine={false} tickLine={false} />
    <Tooltip cursor={false} />
    <Bar
      dataKey="value"
      name={title}
      {unit}
      barSize={22}
      radius={[0, 4, 4, 0]}
      label={{ position: 'right', formatter: (value) => `${value} ${unit}`, fill: '#14213d' }}
    />
  </BarChart>
</ResponsiveContainer>
