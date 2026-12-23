<script lang="ts">
  import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'svelcharts';

  let { title, unit, svelcharts, recharts }: { title: string; unit: string; svelcharts: number; recharts: number } =
    $props();

  const data = $derived([
    { library: 'svelcharts', value: svelcharts, fill: '#17171c' },
    { library: 'Recharts', value: recharts, fill: '#ffffff' },
  ]);
</script>

<ResponsiveContainer width="100%" height={170} initialDimension={{ width: 580, height: 170 }}>
  <BarChart {data} layout="vertical" margin={{ top: 0, right: 110, bottom: 0, left: 0 }} {title}>
    <XAxis type="number" hide domain={[0, 'dataMax']} />
    <YAxis
      type="category"
      dataKey="library"
      width={100}
      axisLine={false}
      tickLine={false}
      tick={{ fill: '#17171c', fontSize: 16, fontWeight: 650 }}
    />
    <Tooltip cursor={false} />
    <Bar
      dataKey="value"
      name={title}
      {unit}
      barSize={56}
      label={{
        position: 'right',
        formatter: (value) => `${value} ${unit}`,
        fill: '#17171c',
        fontSize: 20,
        fontWeight: 750,
      }}
    />
  </BarChart>
</ResponsiveContainer>
